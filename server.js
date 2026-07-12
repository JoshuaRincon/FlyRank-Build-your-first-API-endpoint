require('dotenv').config();
const express = require('express');
const { summarize } = require('./src/ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from FlyRank API!', status: 'success' });
});

app.get('/api/time', (req, res) => {
  res.json({ 
    timestamp: new Date().toISOString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

app.post('/api/summarize', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'text field is required and must be a non-empty string' });
    }

    const result = await summarize(text);
    res.json({ summary: result.summary });
  } catch (err) {
    console.error('Summarize error:', err.message);
    res.status(500).json({ error: 'Failed to generate summary. Please try again.' });
  }
});
