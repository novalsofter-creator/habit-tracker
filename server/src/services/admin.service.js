// Сервис администратора: обзор системы и управление пользователями.
// Всё остальное (права, проверка тела запроса) — в middleware и валидаторе.
const prisma = require('../lib/prisma');
const ApiError = require('../utils/ApiError');

/** Общая статистика базы — для панели администратора. */
async function overview() {
  const [users, admins, habits, completions] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.habit.count(),
    prisma.habitLog.count({ where: { completed: true } }),
  ]);

  return { users, admins, habits, completions };
}

/** Список всех пользователей с числом привычек и отметок. */
async function listUsers() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { habits: true } },
    },
  });

  // Отметки считаем отдельным запросом: привычки удаляются каскадом,
  // поэтому группировка по пользователю в Prisma для SQLite неудобна.
  const logs = await prisma.habitLog.groupBy({
    by: ['habitId'],
    where: { completed: true },
    _count: { _all: true },
  });
  const habitsOfUsers = await prisma.habit.findMany({ select: { id: true, userId: true } });

  const habitOwner = new Map(habitsOfUsers.map((h) => [h.id, h.userId]));
  const logsByUser = new Map();
  for (const row of logs) {
    const userId = habitOwner.get(row.habitId);
    if (!userId) continue;
    logsByUser.set(userId, (logsByUser.get(userId) || 0) + row._count._all);
  }

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    habitsCount: user._count.habits,
    completionsCount: logsByUser.get(user.id) || 0,
  }));
}

/** Меняет роль пользователя. Нельзя снять роль с самого себя. */
async function changeRole(adminId, userId, role) {
  if (adminId === userId && role !== 'ADMIN') {
    throw ApiError.badRequest('Нельзя снять роль администратора с самого себя');
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('Пользователь не найден');

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  return updated;
}

/** Удаляет пользователя вместе с привычками и отметками (каскад в схеме). */
async function deleteUser(adminId, userId) {
  if (adminId === userId) {
    throw ApiError.badRequest('Нельзя удалить свой собственный аккаунт');
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw ApiError.notFound('Пользователь не найден');

  await prisma.user.delete({ where: { id: userId } });
  return { id: userId };
}

module.exports = { overview, listUsers, changeRole, deleteUser };
