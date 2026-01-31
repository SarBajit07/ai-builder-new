// Quick diagnostic script to test Anthropic API directly
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
});

async function testAnthropicModels() {
    console.log('🔍 Testing Anthropic API...\n');
    console.log(`API Key present: ${!!process.env.ANTHROPIC_API_KEY}`);
    console.log(`API Key prefix: ${process.env.ANTHROPIC_API_KEY?.substring(0, 15)}...\n`);

    const modelsToTest = [
        'claude-3-5-sonnet-20241022',
        'claude-3-5-sonnet-20240620',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307',
    ];

    for (const model of modelsToTest) {
        console.log(`\n📝 Testing model: ${model}`);
        try {
            const msg = await anthropic.messages.create({
                model,
                max_tokens: 100,
                messages: [{ role: "user", content: "Say hello" }],
            });

            console.log(`✅ SUCCESS! Model ${model} works!`);
            console.log(`   Response: ${msg.content[0].text.substring(0, 50)}...`);
            console.log(`   Tokens: ${msg.usage.input_tokens + msg.usage.output_tokens}`);
            return model; // Return the working model
        } catch (err) {
            console.log(`❌ FAILED: ${err.status} - ${err.message}`);
            if (err.error) {
                console.log(`   Error type: ${err.error.type}`);
            }
        }
    }

    console.log('\n❌ No working models found!');
    return null;
}

testAnthropicModels().catch(console.error);
