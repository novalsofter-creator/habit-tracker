// Middleware проверки JWT: заголовок Authorization: Bearer <token>.
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const prisma = require('../lib/prisma');

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw ApiError.unauthorized('Нужен заголовок Authorization: Bearer <token>');
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      throw ApiError.unauthorized('Токен недействителен или истёк');
    }

    // Пользователь мог быть удалён после выдачи токена
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    if (!user) throw ApiError.unauthorized('Пользователь не найден');

    req.user = user; // дальше контроллеры пользуются req.user.id
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Проверка роли администратора.
 * Ставится после requireAuth: там уже заполнен req.user.
 */
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'ADMIN') {
    return next(ApiError.forbidden('Нужны права администратора'));
  }
  return next();
}

module.exports = { requireAuth, requireAdmin };
