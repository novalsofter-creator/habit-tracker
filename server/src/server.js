// Точка входа: запускает HTTP-сервер.
require('dotenv').config();
const app = require('./app');
const prisma = require('./lib/prisma');

// Порт берём из .env, но игнорируем пустое/нулевое значение
const parsedPort = Number.parseInt(process.env.PORT, 10);
const PORT = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 4000;

// Проверяем, что секрет для JWT задан: иначе токены будут небезопасными
if (!process.env.JWT_SECRET) {
  console.error('[fatal] JWT_SECRET не задан. Скопируйте .env.example в .env');
  process.exit(1);
}

async function start() {
  try {
    await prisma.$connect();
    console.log('[db] SQLite подключена');

    const server = app.listen(PORT, '127.0.0.1', () => {
      console.log(`[api] http://127.0.0.1:${PORT}`);
    });

    // Аккуратное завершение: закрываем сервер и соединение с БД
    const shutdown = async (signal) => {
      console.log(`\n[api] ${signal}, останавливаюсь…`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[fatal] Не удалось запустить сервер:', err);
    process.exit(1);
  }
}

start();
