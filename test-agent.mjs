
async function testAgentRoute() {
    console.log('🧪 Testing /api/agent route integration...');

    const prompt = "Create a simple landing page for a coffee shop";

    try {
        const response = await fetch('http://localhost:3000/api/agent', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt,
                // No phase/project/planData prompts the "test mode" logic I added
                model: "claude-3-haiku-20240307"
            }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            console.log('✅ Success! Route responded correctly.');

            const files = Object.keys(data.files || {});
            console.log(`📁 Files generated (${files.length}):`);
            files.forEach(f => console.log(`   - ${f}`));

            if (files.length > 0) {
                const content = data.files[files[0]];
                console.log(`\n📝 Preview of ${files[0]}:`);
                console.log(content.substring(0, 150) + '...');
            }
        } else {
            console.log('❌ API reported failure');
            console.log('Error:', data.error);
            if (data.stack) console.log('\n--- SERVER STACK TRACE ---\n', data.stack);
            if (data.details) console.log('\n--- DETAILS ---\n', data.details);
        }

    } catch (error) {
        console.error('❌ Request failed:', error.message);
    }
}

testAgentRoute();
