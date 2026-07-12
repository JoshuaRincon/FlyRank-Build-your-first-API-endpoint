const API_KEY = process.env.GEMINI_API_KEY;
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function complete(prompt, { schema, schemaDesc }) {
  if (!API_KEY) {
    throw new Error('GEMINI_API_KEY not configured. Get a free key at https://aistudio.google.com/apikey');
  }

  const schemaJson = JSON.stringify(schemaDesc);

  function buildBody(extraInstruction = '') {
    return {
      contents: [{
        parts: [
          { text: `${prompt.system}\n\nOutput format (JSON schema): ${schemaJson}\nReturn ONLY valid JSON without markdown backticks or extra text.${extraInstruction}` },
          { text: prompt.user }
        ]
      }],
      generationConfig: {
        response_mime_type: 'application/json',
        temperature: 0.1,
        maxOutputTokens: 500
      }
    };
  }

  function doRequest(body) {
    return withTimeout(
      fetch(`${BASE_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
    );
  }

  function parseAndValidate(rawText, schema) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return null;
    }
    const result = schema.safeParse(parsed);
    return result.success ? result.data : null;
  }

  let response = await callWithRetry(async () => {
    const res = await doRequest(buildBody());
    return handleResponse(res);
  }, 2);

  let rawText = response.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response from AI provider');

  let validated = parseAndValidate(rawText, schema);

  if (!validated) {
    console.log('[Gemini] First attempt failed schema validation, retrying...');
    response = await callWithRetry(async () => {
      const res = await doRequest(buildBody('\nCRITICAL: You MUST return raw JSON only. No backticks, no markdown.'));
      return handleResponse(res);
    }, 1);

    rawText = response.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty response from AI provider on retry');

    validated = parseAndValidate(rawText, schema);

    if (!validated) {
      throw new Error('AI response could not be validated against schema after retry');
    }
  }

  logUsage(response.usageMetadata || {});

  return validated;
}

async function handleResponse(res) {
  if (res.status === 400) {
    const err = new Error('Bad request to AI provider');
    err.status = 400;
    throw err;
  }
  if (res.status === 401 || res.status === 403) {
    const err = new Error('Invalid or unauthorized API key');
    err.status = res.status;
    throw err;
  }
  if (res.status === 429 || (res.status >= 500 && res.status < 600)) {
    const err = new Error(`AI provider error: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  if (!res.ok) {
    const err = new Error(`AI provider unexpected error: ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function logUsage(usage) {
  const inputTokens = usage.promptTokenCount || 0;
  const outputTokens = usage.candidatesTokenCount || 0;
  const cost = (inputTokens / 1e6 * 0.10) + (outputTokens / 1e6 * 0.40);
  console.log(`[Gemini] summarize | ${inputTokens} in / ${outputTokens} out | $${cost.toFixed(6)} cost`);
}

async function withTimeout(promise, ms = 30000) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('AI request timed out after 30s')), ms)
  );
  return Promise.race([promise, timeout]);
}

async function callWithRetry(fn, maxRetries = 2) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const retryable = err.status === 429 || (err.status >= 500 && err.status < 600);
      if (retryable && attempt < maxRetries) {
        const delay = Math.pow(2, attempt) * 1000;
        console.log(`[Gemini] Retry ${attempt + 1}/${maxRetries} (${err.status}) after ${delay}ms`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw err;
    }
  }
}

module.exports = { complete };
