// Единый класс ошибки приложения: статус + код + сообщение.
// Контроллеры бросают ApiError, а errorHandler превращает её в JSON.
class ApiError extends Error {
  constructor(status, message, code = undefined, details = undefined) {
    super(message);
    this.status = status;
    this.code = code || defaultCode(status);
    this.details = details;
    this.isOperational = true;
  }

  static badRequest(message = 'Некорректный запрос', details) {
    return new ApiError(400, message, 'BAD_REQUEST', details);
  }
  static unauthorized(message = 'Требуется авторизация') {
    return new ApiError(401, message, 'UNAUTHORIZED');
  }
  static forbidden(message = 'Нет доступа') {
    return new ApiError(403, message, 'FORBIDDEN');
  }
  static notFound(message = 'Ресурс не найден') {
    return new ApiError(404, message, 'NOT_FOUND');
  }
  static conflict(message = 'Конфликт данных') {
    return new ApiError(409, message, 'CONFLICT');
  }
}

function defaultCode(status) {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status >= 500) return 'INTERNAL_ERROR';
  return 'BAD_REQUEST';
}

module.exports = ApiError;
