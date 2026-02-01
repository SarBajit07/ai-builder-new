import { Pinecone } from '@pinecone-database/pinecone';
import fs from 'fs';
import path from 'path';

const INDEX_NAME = 'ai-builder-kb';
const NAMESPACES = ['AGENTS', 'CORE', 'FRAMEWORKS', 'PROJECT'];

async function inspect() {
    console.log("--- Knowledge Base Inspector ---");

    // Auth
    const envPath = path.join(process.cwd(), '.env');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const apiKeyMatch = envContent.match(/PINECONE_API_KEY=(.*)/);
    const apiKey = apiKeyMatch ? apiKeyMatch[1].trim() : '';

    const pc = new Pinecone({ apiKey });
    const index = pc.index(INDEX_NAME);

    for (const ns of NAMESPACES) {
        console.log(`\n📦 Namespace: ${ns}`);

        try {
            // Use listPaginated for serverless to see actual IDs
            const listResponse = await index.namespace(ns).listPaginated({ limit: 3 });

            if (!listResponse.vectors || listResponse.vectors.length === 0) {
                console.log("   (Empty)");
                continue;
            }

            // Fetch metadata for those IDs
            const ids = listResponse.vectors.map(v => v.id);
            const fetchResponse = await index.namespace(ns).fetch(ids as string[]);

            Object.entries(fetchResponse.records).forEach(([id, record], i) => {
                const metadata = record.metadata as any;
                console.log(`   ${i + 1}. [ID: ${id}]`);
                console.log(`      Source: ${metadata.source}`);
                if (metadata.text) {
                    const snippet = metadata.text.split('\n')[0].substring(0, 100);
                    console.log(`      Content: "${snippet}..."`);
                }
            });
        } catch (e: any) {
            console.error(`   Error listing ${ns}:`, e.message);
        }
    }
}

inspect().catch(console.error);
