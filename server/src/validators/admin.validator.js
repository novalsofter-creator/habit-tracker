// Валидация запросов администратора.
const { z } = require('zod');

const roleSchema = z.object({
  role: z.enum(['USER', 'ADMIN'], {
    errorMap: () => ({ message: 'Роль: USER или ADMIN' }),
  }),
});

const userIdParamSchema = z.object({
  id: z.string().min(1, 'Некорректный id'),
});

module.exports = { roleSchema, userIdParamSchema };
