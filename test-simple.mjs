// Simple test script to verify Pinecone setup
// Run with: node --loader ts-node/esm test-simple.mjs

async function testPinecone() {
    console.log('Testing Pinecone Integration...\n');

    try {
        // Test 1: Get stats
        console.log('[1/3] Testing GET /api/kb/index...');
        const statsResponse = await fetch('http://localhost:3000/api/kb/index');
        const statsData = await statsResponse.json();

        if (statsResponse.ok) {
            console.log('✅ SUCCESS');
            console.log('Stats:', JSON.stringify(statsData, null, 2));
        } else {
            console.log('❌ FAILED');
            console.log('Error:', statsData);
        }

        console.log('\n[2/3] Testing POST /api/kb/index (indexing)...');
        const indexResponse = await fetch('http://localhost:3000/api/kb/index', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        });
        const indexData = await indexResponse.json();

        if (indexResponse.ok) {
            console.log('✅ SUCCESS');
            console.log('Result:', JSON.stringify(indexData, null, 2));
        } else {
            console.log('❌ FAILED');
            console.log('Error:', indexData);
        }

        console.log('\n[3/3] Testing POST /api/kb/search...');
        const searchResponse = await fetch('http://localhost:3000/api/kb/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query: 'How to use React hooks?',
                topK: 5
            })
        });
        const searchData = await searchResponse.json();

        if (searchResponse.ok) {
            console.log('✅ SUCCESS');
            console.log('Results:', JSON.stringify(searchData, null, 2));
        } else {
            console.log('❌ FAILED');
            console.log('Error:', searchData);
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

testPinecone();
