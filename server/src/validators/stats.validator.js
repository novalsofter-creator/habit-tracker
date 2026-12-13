// Валидация параметров статистики.
const { z } = require('zod');

const chartQuerySchema = z.object({
  range: z.enum(['7', '30', '90']).optional().default('30'),
});

module.exports = { chartQuerySchema };
