// Централизованная обработка ошибок: одно место, один формат ответа.
const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

/** 404 для неизвестных маршрутов. */
function notFoundHandler(req, res) {
  res.status(404).json({
    error: { code: 'NOT_FOUND', message: `Маршрут ${req.method} ${req.originalUrl} не найден` },
  });
}

/* eslint-disable no-unused-vars */
function errorHandler(err, req, res, next) {
  // Ошибки валидации Zod → 400 с деталями по полям
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Проверьте введённые данные',
        details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    });
  }

  // Известные ошибки Prisma
  if (err.code === 'P2002') {
    return res.status(409).json({
      error: { code: 'CONFLICT', message: 'Такая запись уже существует' },
    });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Запись не найдена' },
    });
  }

  const status = err.status || 500;
  const isServerError = status >= 500;

  if (isServerError) {
    // Подробности — только в лог сервера, клиенту стек не отдаём
    console.error('[error]', err);
  }

  res.status(status).json({
    error: {
      code: err.code || (isServerError ? 'INTERNAL_ERROR' : 'BAD_REQUEST'),
      message: isServerError ? 'Внутренняя ошибка сервера' : err.message,
      ...(err.details ? { details: err.details } : {}),
    },
  });
}

module.exports = { errorHandler, notFoundHandler, ApiError };
