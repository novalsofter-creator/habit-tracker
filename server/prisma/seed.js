// Seed-скрипт: демо-пользователь и 90 дней правдоподобных данных.
// Запуск: npm run db:seed
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { toDateKey, addDays, isoWeekday, today } = require('../src/utils/date');

const prisma = new PrismaClient();

// Детерминированный «случайный» генератор — чтобы графики при повторном
// запуске сида выглядели одинаково красиво.
function makeRandom(seed) {
  let s = seed;
  return function random() {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DEMO_EMAIL = 'demo@habit.app';
const DEMO_PASSWORD = 'demo1234';
// Администратор видит всех пользователей в разделе /admin
const ADMIN_EMAIL = 'admin@habit.app';
const ADMIN_PASSWORD = 'admin1234';

// Название, эмодзи, цвет, частота, дни, цель, вероятность выполнения, «страховка» стрика
const HABITS = [
  {
    title: 'Пить воду',
    description: '8 стаканов воды в течение дня',
    emoji: '💧',
    color: '#0ea5e9',
    frequency: 'DAILY',
    targetDays: null,
    goal: 8,
    probability: 0.88,
    seed: 11,
    forceLastDays: 17,
  },
  {
    title: 'Спорт',
    description: 'Тренировка: зал или бег на улице',
    emoji: '🏃',
    color: '#f97316',
    frequency: 'CUSTOM',
    targetDays: '1,3,5',
    goal: null,
    probability: 0.72,
    seed: 23,
    forceLastDays: 0,
  },
  {
    title: 'Чтение 20 минут',
    description: 'Художественная литература вместо телефона',
    emoji: '📚',
    color: '#8b5cf6',
    frequency: 'DAILY',
    targetDays: null,
    goal: 20,
    probability: 0.8,
    seed: 37,
    forceLastDays: 12,
  },
  {
    title: 'Медитация',
    description: '10 минут тишины утром',
    emoji: '🧘',
    color: '#10b981',
    frequency: 'DAILY',
    targetDays: null,
    goal: 10,
    probability: 0.62,
    seed: 41,
    forceLastDays: 0,
  },
  {
    title: 'Сон до 23:00',
    description: 'Телефон в сторону, свет выключен',
    emoji: '🌙',
    color: '#6366f1',
    frequency: 'CUSTOM',
    targetDays: '1,2,3,4,5',
    goal: null,
    probability: 0.66,
    seed: 53,
    forceLastDays: 5,
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // upsert — повторный запуск не создаёт второго демо-пользователя
  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { name: 'Демо Пользователь', passwordHash, role: 'USER' },
    create: { name: 'Демо Пользователь', email: DEMO_EMAIL, passwordHash, role: 'USER' },
  });

  // Администратор без привычек: его задача — смотреть список пользователей
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { name: 'Администратор', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'ADMIN' },
    create: {
      name: 'Администратор',
      email: ADMIN_EMAIL,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
      role: 'ADMIN',
    },
  });

  // Чистим прежние привычки демо-пользователя (логи удалятся каскадом)
  await prisma.habit.deleteMany({ where: { userId: user.id } });

  const lastDay = today();
  let totalLogs = 0;

  for (const def of HABITS) {
    const random = makeRandom(def.seed);
    // Привычки созданы 90 дней назад, чтобы вся история попала в статистику
    const createdAt = addDays(lastDay, -89);

    const habit = await prisma.habit.create({
      data: {
        userId: user.id,
        title: def.title,
        description: def.description,
        emoji: def.emoji,
        color: def.color,
        frequency: def.frequency,
        targetDays: def.targetDays,
        goal: def.goal,
        createdAt,
      },
    });

    const isScheduled = (date) =>
      def.frequency === 'DAILY' ||
      String(def.targetDays || '')
        .split(',')
        .includes(String(isoWeekday(date)));

    const logs = [];
    for (let i = 0; i < 90; i += 1) {
      const date = addDays(lastDay, -i);
      if (!isScheduled(date)) continue;

      const force = i < def.forceLastDays;
      if (!force && random() > def.probability) continue;

      logs.push({ habitId: habit.id, date, completed: true });
    }

    if (logs.length > 0) {
      await prisma.habitLog.createMany({ data: logs });
      totalLogs += logs.length;
    }
  }

  console.log('✅ Seed готов');
  console.log(`   Email:    ${DEMO_EMAIL}`);
  console.log(`   Пароль:   ${DEMO_PASSWORD}`);
  console.log(`   Админ:    ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`   Привычек: ${HABITS.length}`);
  console.log(`   Отметок:  ${totalLogs} за последние 90 дней`);
}

main()
  .catch((e) => {
    console.error('❌ Ошибка seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
