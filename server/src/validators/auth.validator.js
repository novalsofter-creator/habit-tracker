// Валидация запросов аутентификации.
const { z } = require('zod');

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Укажите имя' })
    .trim()
    .min(2, 'Имя должно быть не короче 2 символов')
    .max(50, 'Имя слишком длинное'),
  email: z
    .string({ required_error: 'Укажите email' })
    .trim()
    .toLowerCase()
    .email('Некорректный email'),
  password: z
    .string({ required_error: 'Укажите пароль' })
    .min(6, 'Пароль должен быть не короче 6 символов')
    .max(72, 'Пароль слишком длинный (максимум 72 символа)'),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email'),
  password: z.string().min(1, 'Укажите пароль'),
});

module.exports = { registerSchema, loginSchema };
