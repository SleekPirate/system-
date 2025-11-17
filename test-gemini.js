const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = 'AIzaSyBdeXHnDPoQFbfaCa9JcctI5FDytolIgLg';

async function testGemini() {
  console.log('Testing Google Gemini API...\n');
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try gemini-2.5-flash
    console.log('Trying gemini-2.5-flash...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent('Say hello in one sentence.');
    const text = result.response.text();
    console.log('✅ Success with gemini-2.5-flash!');
    console.log('Response:', text);
  } catch (error) {
    console.log('❌ Failed with gemini-2.5-flash:', error.message);
  }
}

testGemini();
