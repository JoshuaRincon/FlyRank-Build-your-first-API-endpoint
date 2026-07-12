require('dotenv').config();

const gemini = require('./providers/gemini');
const { summarizeSchema } = require('./schemas');

const PROVIDER = process.env.AI_PROVIDER || 'gemini';

function getProvider() {
  switch (PROVIDER) {
    case 'gemini':
      return gemini;
    // case 'groq': return groq;
    // case 'ollama': return ollama;
    default:
      throw new Error(`Unknown AI provider: ${PROVIDER}`);
  }
}

async function summarize(text) {
  const provider = getProvider();

  const prompt = {
    system: 'You are a precise text summarizer. Read the user text and summarize it into exactly 3 concise bullet points covering the key ideas.',
    user: `Summarize the following text into 3 bullet points:\n\n${text}`
  };

  const schemaDesc = {
    summary: ['bullet point 1 text', 'bullet point 2 text', 'bullet point 3 text']
  };

  const result = await provider.complete(prompt, {
    schema: summarizeSchema,
    schemaDesc
  });

  return result;
}

module.exports = { summarize };
