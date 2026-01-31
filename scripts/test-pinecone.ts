/**
 * Pinecone Vector Database Test Script
 * Run this to verify Pinecone integration is working
 * 
 * Usage: node --loader ts-node/esm scripts/test-pinecone.ts
 */

import { initPinecone, ensureIndexExists, getIndexStats } from '../lib/db/pinecone-config';
import { generateEmbedding } from '../lib/kb/embeddings';
import { loadKBFiles } from '../lib/kb/loader';
import { indexKBFiles } from '../lib/kb/vector-indexer';
import { semanticSearch } from '../lib/kb/semantic-search';

async function testPineconeConnection() {
    console.log('\n🔍 Testing Pinecone Connection...');

    try {
        const client = await initPinecone();
        console.log('✅ Successfully connected to Pinecone');
        return true;
    } catch (error) {
        console.error('❌ Failed to connect to Pinecone:', error);
        return false;
    }
}

async function testEmbeddingGeneration() {
    console.log('\n🔍 Testing Embedding Generation...');

    try {
        const testText = 'This is a test sentence for embedding generation';
        const result = await generateEmbedding(testText);

        console.log(`✅ Generated embedding with ${result.dimensions} dimensions`);
        console.log(`   First 5 values: [${result.embedding.slice(0, 5).map(v => v.toFixed(4)).join(', ')}...]`);
        return true;
    } catch (error) {
        console.error('❌ Failed to generate embedding:', error);
        return false;
    }
}

async function testIndexCreation() {
    console.log('\n🔍 Testing Index Creation...');

    try {
        await ensureIndexExists();
        const stats = await getIndexStats();

        console.log('✅ Index exists and is accessible');
        console.log(`   Total vectors: ${stats.totalRecordCount || 0}`);
        console.log(`   Dimension: ${stats.dimension || 384}`);
        return true;
    } catch (error) {
        console.error('❌ Failed to create/access index:', error);
        return false;
    }
}

async function testKBIndexing() {
    console.log('\n🔍 Testing KB File Indexing...');

    try {
        const kbFiles = await loadKBFiles();
        console.log(`   Found ${kbFiles.length} KB files`);

        // Index just the first file for testing
        if (kbFiles.length > 0) {
            const testFile = kbFiles[0];
            console.log(`   Indexing test file: ${testFile.path}`);

            const result = await indexKBFiles([testFile]);
            console.log(`✅ Successfully indexed ${result.filesIndexed} file(s)`);
            console.log(`   Total chunks: ${result.totalChunks}`);
            return true;
        } else {
            console.log('⚠️  No KB files found to index');
            return false;
        }
    } catch (error) {
        console.error('❌ Failed to index KB files:', error);
        return false;
    }
}

async function testSemanticSearch() {
    console.log('\n🔍 Testing Semantic Search...');

    try {
        const testQuery = 'How do I use React components?';
        console.log(`   Query: "${testQuery}"`);

        const results = await semanticSearch(testQuery, {
            topK: 5,
            minScore: 0.5,
        });

        console.log(`✅ Found ${results.length} relevant chunks`);

        if (results.length > 0) {
            console.log('\n   Top result:');
            console.log(`   - File: ${results[0].filePath}`);
            console.log(`   - Score: ${results[0].score.toFixed(4)}`);
            console.log(`   - Text: ${results[0].text.substring(0, 100)}...`);
        }

        return true;
    } catch (error) {
        console.error('❌ Failed to perform semantic search:', error);
        return false;
    }
}

async function runAllTests() {
    console.log('🚀 Starting Pinecone Integration Tests\n');
    console.log('='.repeat(60));

    const tests = [
        { name: 'Connection', fn: testPineconeConnection },
        { name: 'Embedding Generation', fn: testEmbeddingGeneration },
        { name: 'Index Creation', fn: testIndexCreation },
        { name: 'KB Indexing', fn: testKBIndexing },
        { name: 'Semantic Search', fn: testSemanticSearch },
    ];

    const results = [];

    for (const test of tests) {
        const passed = await test.fn();
        results.push({ name: test.name, passed });
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n📊 Test Results:\n');

    results.forEach(({ name, passed }) => {
        console.log(`${passed ? '✅' : '❌'} ${name}`);
    });

    const passedCount = results.filter(r => r.passed).length;
    const totalCount = results.length;

    console.log(`\n${passedCount}/${totalCount} tests passed`);

    if (passedCount === totalCount) {
        console.log('\n🎉 All tests passed! Pinecone integration is working correctly.\n');
    } else {
        console.log('\n⚠️  Some tests failed. Please check the errors above.\n');
    }
}

// Run tests
runAllTests().catch(console.error);
