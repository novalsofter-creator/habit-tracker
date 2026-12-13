// Express-приложение. Вынесено из server.js, чтобы тесты могли
// импортировать app без запуска слушателя порта.
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const apiRoutes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiters');

const app = express();

// ── Безопасность
// helmet выставляет защитные HTTP-заголовки (CSP, X-Content-Type-Options и др.)
app.use(helmet());

// CORS: принимаем запросы только с адреса фронтенда.
// Список в CLIENT_ORIGIN можно задать через запятую.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// В dev разрешаем любой loopback-адрес: Vite может открыться как localhost или 127.0.0.1
function isDevLoopback(origin) {
  return process.env.NODE_ENV !== 'production' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      // Postman/curl и same-origin запросы приходят без origin
      if (!origin || allowedOrigins.includes(origin) || isDevLoopback(origin)) {
        return callback(null, true);
      }
      const error = new Error('CORS: origin не разрешён');
      error.status = 403;
      error.code = 'CORS_FORBIDDEN';
      return callback(error);
    },
    credentials: true,
  }),
);

// ── Парсинг JSON с ограничением размера (защита от тяжёлых payload)
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// ── Ограничение частоты запросов
app.use('/api', apiLimiter);

// ── Маршруты
app.get('/', (req, res) => {
  res.json({ name: 'Habit Tracker API', version: '1.0.0', docs: '/api/health' });
});
app.use('/api', apiRoutes);

// ── Ошибки (всегда последними)
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
