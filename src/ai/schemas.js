const { z } = require('zod');

const summarizeSchema = z.object({
  summary: z.array(z.string()).min(3).max(3)
});

module.exports = { summarizeSchema };
