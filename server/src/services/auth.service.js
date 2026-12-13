// Сервис аутентификации: регистрация, вход, выдача JWT.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;

/** Публичное представление пользователя — без passwordHash. */
function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/** Подписывает access-токен (JWT). В payload кладём только id и email. */
function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw ApiError.conflict('Пользователь с таким email уже существует');

  // Пароль никогда не сохраняется в открытом виде — только bcrypt-хеш
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });

  return { user: toPublicUser(user), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  // Одинаковое сообщение для «нет пользователя» и «неверный пароль»,
  // чтобы нельзя было перебором узнать существующие email
  if (!user) throw ApiError.unauthorized('Неверный email или пароль');

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) throw ApiError.unauthorized('Неверный email или пароль');

  return { user: toPublicUser(user), token: signToken(user) };
}

async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.unauthorized('Пользователь не найден');
  return toPublicUser(user);
}

module.exports = { register, login, getMe, signToken, toPublicUser };
