import { selectKBHybrid } from '../lib/kb/selector-semantic';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

async function testSemanticSelection() {
    console.log('🧪 Testing Semantic KB Selection...\n');

    const testCases = [
        {
            prompt: "How do I use React hooks like useState?",
            expectedKeywords: ['react', 'hooks'],
            desc: "React Hooks Query"
        },
        {
            prompt: "I need to style a button with gradients and glassmorphism",
            expectedKeywords: ['tailwind', 'css'],
            desc: "Tailwind Styling Query"
        },
        {
            prompt: "Create a route handler for API",
            expectedKeywords: ['nextjs', 'api'],
            desc: "Next.js API Query"
        }
    ];

    for (const test of testCases) {
        console.log(`\n----------------------------------------`);
        console.log(`📋 Test Case: ${test.desc}`);
        console.log(`📝 Prompt: "${test.prompt}"`);

        try {
            const result = await selectKBHybrid({
                prompt: test.prompt,
                agentRole: 'coder',
                projectStack: ['nextjs', 'react', 'tailwind'],
                mode: 'generation',
                debug: true
            });

            console.log(`\n✅ Selected ${result.files.length} files:`);

            result.files.forEach((file: any, index) => {
                const isSemantic = file.semanticScore !== undefined;
                const source = isSemantic ? `🤖 Semantic (${(file.semanticScore * 100).toFixed(0)}%)` : '📁 Priority';
                console.log(`${index + 1}. [${source}] ${file.path}`);
            });

            // Validation
            const hasSemantic = result.files.some((f: any) => f.semanticScore !== undefined);
            if (hasSemantic) {
                console.log(`\n✨ Semantic Search ACTIVE: Found semantically relevant files.`);
            } else {
                console.log(`\n⚠️ Semantic Search INACTIVE: No semantic matches found (fallback used?)`);
            }

        } catch (error) {
            console.error(`❌ Error:`, error);
        }
    }
}

testSemanticSelection().catch(console.error);
