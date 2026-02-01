
import { Pinecone } from '@pinecone-database/pinecone';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const INDEX_NAME = 'ai-builder-kb';

async function dumpKB() {
    console.log("📦 Dumping Knowledge Base to JSON...");

    const apiKey = process.env.PINECONE_API_KEY;
    if (!apiKey) throw new Error("PINECONE_API_KEY not found");

    const pc = new Pinecone({ apiKey });
    const index = pc.index(INDEX_NAME);

    try {
        // List vectors (fetch first 50 to give a good sample)
        const listResponse = await index.listPaginated({ limit: 50 });

        if (!listResponse.vectors || listResponse.vectors.length === 0) {
            console.log("⚠️ Index is empty.");
            return;
        }

        const ids = listResponse.vectors.map(v => v.id!);
        console.log(`FOUND ${ids.length} vectors. Fetching details...`);

        const fetchResponse = await index.fetch(ids);
        const records = Object.values(fetchResponse.records);

        // Sanitize for readability (truncate huge embeddings)
        const sanitized = records.map(r => ({
            id: r.id,
            metadata: r.metadata,
            // Show only first 5 values of embedding to keep JSON readable
            embedding_preview: r.values.slice(0, 5).concat(r.values.length > 5 ? ["... (768 total)"] : [] as any)
        }));

        const outputPath = path.join(process.cwd(), 'kb-dump.json');
        fs.writeFileSync(outputPath, JSON.stringify(sanitized, null, 2));

        console.log(`✅ Dump saved to: ${outputPath}`);
    } catch (error) {
        console.error("❌ Dump failed:", error);
    }
}

dumpKB();
