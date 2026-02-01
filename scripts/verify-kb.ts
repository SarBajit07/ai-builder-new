
import { retrieve_kb_context, formatKBContext } from '../lib/kb/retrieve';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables manually since we're running as a script
dotenv.config({ path: path.join(process.cwd(), '.env') });

async function verifyKB() {
    console.log("🔍 Verifying Knowledge Base Retrieval...");
    console.log("----------------------------------------");

    const query = "lucide imports";
    console.log(`Query: "${query}"`);

    try {
        console.time("Search Time");
        const result = await retrieve_kb_context(query, 5, 0.0, true);
        console.timeEnd("Search Time");

        console.log(`\n✅ Retrieved ${result.files.length} relevant files`);
        console.log(`📊 Average Score: ${(result.avgScore * 100).toFixed(1)}%`);

        if (result.files.length === 0) {
            console.warn("⚠️  No results found. Index might be empty or threshold too high.");
        }

        result.files.forEach((file, i) => {
            console.log(`\nMatch #${i + 1}: ${file.filePath}`);
            console.log(`Confidence: ${(file.maxScore * 100).toFixed(1)}%`);
            console.log(`Preview: "${file.chunks[0].substring(0, 100)}..."`);
        });

    } catch (error) {
        console.error("❌ KB Verification Failed:", error);
    }
}

verifyKB();
