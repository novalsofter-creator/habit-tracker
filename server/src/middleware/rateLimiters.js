// Ограничение частоты запросов — защита от brute-force и простого флуда.
const rateLimit = require('express-rate-limit');

const isTest = process.env.NODE_ENV === 'test';

/** Общий лимит на весь API. */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 10000 : 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Слишком много запросов. Попробуйте позже.' },
  },
});

/** Жёсткий лимит на login/register: 20 попыток за 15 минут. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isTest ? 10000 : 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: { code: 'RATE_LIMITED', message: 'Слишком много попыток входа. Подождите 15 минут.' },
  },
});

module.exports = { apiLimiter, authLimiter };
