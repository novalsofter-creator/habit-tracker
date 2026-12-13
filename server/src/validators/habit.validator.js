// Валидация запросов для привычек.
const { z } = require('zod');

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

// Список ISO-дней недели: "1,3,5"
const targetDays = z
  .string()
  .trim()
  .regex(/^([1-7])(,[1-7])*$/, 'Дни недели: числа 1–7 через запятую, например 1,3,5')
  .optional()
  .nullable();

const frequency = z.enum(['DAILY', 'CUSTOM'], {
  errorMap: () => ({ message: 'Частота: DAILY или CUSTOM' }),
});

// Базовый объект без .refine(), чтобы можно было сделать .partial() для PUT
const habitFields = z.object({
    title: z
      .string({ required_error: 'Укажите название' })
      .trim()
      .min(2, 'Название должно быть не короче 2 символов')
      .max(60, 'Название слишком длинное'),
    description: z.string().trim().max(280, 'Описание до 280 символов').optional().nullable(),
    emoji: z.string().trim().min(1).max(8).optional().default('✅'),
    color: z.string().trim().regex(HEX_COLOR, 'Цвет в формате #RRGGBB').optional().default('#6366f1'),
    frequency: frequency.optional().default('DAILY'),
    targetDays,
    goal: z.coerce.number().int().min(1).max(100).optional().nullable(),
});

const createHabitSchema = habitFields.refine(
  (data) => data.frequency !== 'CUSTOM' || Boolean(data.targetDays),
  { message: 'Для частоты CUSTOM выберите дни недели', path: ['targetDays'] },
);

const updateHabitSchema = habitFields.partial().refine(
  (data) => data.frequency !== 'CUSTOM' || Boolean(data.targetDays),
  { message: 'Для частоты CUSTOM выберите дни недели', path: ['targetDays'] },
);

const toggleSchema = z.object({
  date: z
    .string()
    .regex(DATE_KEY, 'Дата в формате YYYY-MM-DD')
    .optional(),
  // Позволяем явно задать состояние, а без поля — просто переключаем
  completed: z.boolean().optional(),
});

const idParamSchema = z.object({
  id: z.string().min(1, 'Некорректный id'),
});

const listQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional().default('false'),
});

const logsQuerySchema = z.object({
  from: z.string().regex(DATE_KEY).optional(),
  to: z.string().regex(DATE_KEY).optional(),
});

module.exports = {
  createHabitSchema,
  updateHabitSchema,
  toggleSchema,
  idParamSchema,
  listQuerySchema,
  logsQuerySchema,
};
