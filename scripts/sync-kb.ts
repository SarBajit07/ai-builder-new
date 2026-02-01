import { Pinecone } from '@pinecone-database/pinecone';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const INDEX_NAME = 'ai-builder-kb';
const EMBEDDING_MODEL = 'nomic-embed-text';
const KB_DIR = path.join(process.cwd(), 'kb');
const STATE_FILE = path.join(process.cwd(), 'kb-sync-state.json');

const NAMESPACE_MAP = {
    'agents': 'AGENTS',
    'core': 'CORE',
    'frameworks': 'FRAMEWORKS',
    'project': 'PROJECT'
};

async function getEmbedding(text: string) {
    try {
        const res = await fetch('http://localhost:11434/api/embeddings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model: EMBEDDING_MODEL, prompt: text }),
        });
        if (!res.ok) throw new Error(`Ollama error: ${res.status}`);
        const data = await res.json();
        return data.embedding;
    } catch (e) {
        console.error(`[EMBED ERROR]`, e);
        return null;
    }
}

async function start() {
    console.log("[SYNC] Starting Corrected Pipeline...");

    // Auth Check
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const apiKeyMatch = envContent.match(/PINECONE_API_KEY=(.*)/);
    const apiKey = apiKeyMatch ? apiKeyMatch[1].trim() : '';
    if (!apiKey) throw new Error("PINECONE_API_KEY not found in .env");

    const pc = new Pinecone({ apiKey });

    // 1. Check/Create Index
    const indexes = await pc.listIndexes();
    const existing = (indexes.indexes || []).find(i => i.name === INDEX_NAME);

    if (!existing) {
        console.log(`[SYNC] Creating new index: ${INDEX_NAME}...`);
        try {
            await pc.createIndex({
                name: INDEX_NAME,
                dimension: 768,
                metric: 'cosine',
                spec: {
                    serverless: {
                        cloud: 'aws',
                        region: 'us-east-1'
                    }
                }
            });
            console.log("[SYNC] Index creation initiated. Waiting for 'Ready' status...");
        } catch (cre: any) {
            console.error("[SYNC] Create Index Failed!");
            console.error("Status:", cre.status);
            console.error("Message:", cre.message);
            console.error("Body:", cre.body);
            throw cre;
        }
    }

    // 2. Poll for Readiness
    let isReady = false;
    while (!isReady) {
        const desc = await pc.describeIndex(INDEX_NAME);
        if (desc.status?.ready) {
            isReady = true;
            console.log(`[SYNC] Index ${INDEX_NAME} is READY.`);
        } else {
            console.log(`[SYNC] Index status: ${desc.status?.state || 'Initializing'}... waiting 5s`);
            await new Promise(r => setTimeout(r, 5000));
        }
    }

    const index = pc.index(INDEX_NAME);

    // 3. Force Sync (Reset state for new index)
    console.log("[SYNC] Resetting local sync state for fresh ingestion...");
    if (fs.existsSync(STATE_FILE)) fs.unlinkSync(STATE_FILE);
    let state: Record<string, { hash: string }> = {};

    // 4. Process Files
    for (const [folder, namespace] of Object.entries(NAMESPACE_MAP)) {
        const dir = path.join(KB_DIR, folder);
        if (!fs.existsSync(dir)) continue;

        const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
        console.log(`[SYNC] Processing ${folder} -> Namespace: ${namespace}`);

        for (const file of files) {
            const filePath = path.join(dir, file);
            const relPath = `${folder}/${file}`;
            const content = fs.readFileSync(filePath, 'utf8');
            const hash = crypto.createHash('sha256').update(content).digest('hex');

            console.log(`[SYNC] Embedding ${relPath}...`);
            const sections = content.split('\n## ');
            const vectors = [];

            for (let i = 0; i < sections.length; i++) {
                const text = i === 0 ? sections[i] : `## ${sections[i]}`;
                if (text.trim().length === 0) continue;

                const values = await getEmbedding(text);
                if (values) {
                    vectors.push({
                        id: Buffer.from(`${relPath}#${i}`).toString('base64'),
                        values,
                        metadata: {
                            source: relPath,
                            text,
                            lastUpdated: new Date().toISOString(),
                            scope: namespace // Add scope for filtering
                        }
                    });
                }
            }

            if (vectors.length > 0) {
                console.log(`[SYNC] Upserting ${vectors.length} vectors to default namespace (scope=${namespace})...`);
                // Upsert to default namespace
                await index.upsert(vectors);
                state[relPath] = { hash };
                fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
            }
        }
    }
    console.log("[SYNC] Finished populating the NEW index.");
}

start().catch(err => {
    console.error("[CRITICAL] Pipeline Failed:");
    console.error(err);
    process.exit(1);
});
