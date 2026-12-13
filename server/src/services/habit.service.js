// Сервис привычек: CRUD, архивация, переключение отметки.
// Каждая операция проверяет, что привычка принадлежит текущему пользователю.
const prisma = require('../lib/prisma');
const ApiError = require('../utils/ApiError');
const { toDateKey, startOfUtcDay, parseDateKey, today: getToday } = require('../utils/date');
const { calculateCurrentStreak, isScheduledOn } = require('./streak.service');

/** Привычка вместе с отметкой за сегодня и текущим стриком. */
function decorate(habit, day = getToday()) {
  const dayKey = toDateKey(day);
  // Все запросы заранее фильтруют logs по completed: true,
  // поэтому здесь достаточно взять даты
  const completedKeys = habit.logs.map((log) => toDateKey(log.date));
  return {
    id: habit.id,
    userId: habit.userId,
    title: habit.title,
    description: habit.description,
    emoji: habit.emoji,
    color: habit.color,
    frequency: habit.frequency,
    targetDays: habit.targetDays,
    goal: habit.goal,
    isArchived: habit.isArchived,
    createdAt: habit.createdAt,
    completedToday: completedKeys.includes(dayKey),
    scheduledToday: isScheduledOn(habit, day),
    currentStreak: calculateCurrentStreak({ habit, completedKeys, today: day }),
    totalCompleted: completedKeys.length,
  };
}

async function listHabits(userId, { includeArchived = false, day = getToday() } = {}) {
  const habits = await prisma.habit.findMany({
    where: { userId, ...(includeArchived ? {} : { isArchived: false }) },
    include: { logs: { where: { completed: true }, select: { date: true } } },
    orderBy: [{ isArchived: 'asc' }, { createdAt: 'asc' }],
  });
  return habits.map((h) => decorate(h, day));
}

/** Находит привычку пользователя или бросает 404 (чужую не показываем как 403). */
async function findOwnedHabit(userId, habitId, include = {}) {
  const habit = await prisma.habit.findFirst({ where: { id: habitId, userId }, include });
  if (!habit) throw ApiError.notFound('Привычка не найдена');
  return habit;
}

async function getHabit(userId, habitId) {
  const habit = await findOwnedHabit(userId, habitId, {
    logs: { where: { completed: true }, select: { date: true } },
  });
  return decorate(habit);
}

async function createHabit(userId, data) {
  const habit = await prisma.habit.create({
    data: {
      userId,
      title: data.title,
      description: data.description ?? null,
      emoji: data.emoji || '✅',
      color: data.color || '#6366f1',
      frequency: data.frequency || 'DAILY',
      targetDays: data.frequency === 'CUSTOM' ? data.targetDays : null,
      goal: data.goal ?? null,
    },
    include: { logs: true },
  });
  return decorate(habit);
}

async function updateHabit(userId, habitId, data) {
  await findOwnedHabit(userId, habitId);

  const habit = await prisma.habit.update({
    where: { id: habitId },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.emoji !== undefined ? { emoji: data.emoji } : {}),
      ...(data.color !== undefined ? { color: data.color } : {}),
      ...(data.frequency !== undefined ? { frequency: data.frequency } : {}),
      ...(data.targetDays !== undefined ? { targetDays: data.targetDays } : {}),
      ...(data.goal !== undefined ? { goal: data.goal } : {}),
      // Возврат из архива: если меняется frequency с DAILY, targetDays очищаем
      ...(data.frequency === 'DAILY' ? { targetDays: null } : {}),
    },
    include: { logs: { where: { completed: true }, select: { date: true } } },
  });
  return decorate(habit);
}

async function deleteHabit(userId, habitId) {
  await findOwnedHabit(userId, habitId);
  // HabitLog удалится каскадно (onDelete: Cascade в схеме)
  await prisma.habit.delete({ where: { id: habitId } });
  return { id: habitId };
}

async function archiveHabit(userId, habitId, isArchived) {
  await findOwnedHabit(userId, habitId);
  const habit = await prisma.habit.update({
    where: { id: habitId },
    data: { isArchived },
    include: { logs: { where: { completed: true }, select: { date: true } } },
  });
  return decorate(habit);
}

/**
 * Переключение отметки за день (по умолчанию — сегодня).
 * Если отметка есть — она удаляется, если нет — создаётся.
 * Уникальный индекс (habitId, date) гарантирует одну отметку на день.
 */
async function toggleHabit(userId, habitId, { date, completed } = {}) {
  const habit = await findOwnedHabit(userId, habitId);

  const day = date ? parseDateKey(date) : getToday();
  if (!day) throw ApiError.badRequest('Неверная дата');
  if (day > getToday()) throw ApiError.badRequest('Нельзя отметить будущий день');
  if (toDateKey(day) < toDateKey(habit.createdAt)) {
    throw ApiError.badRequest('Нельзя отметить день до создания привычки');
  }

  const existing = await prisma.habitLog.findUnique({
    where: { habitId_date: { habitId, date: day } },
  });

  // completed === false — явное снятие отметки
  const shouldRemove = completed === false || (completed === undefined && Boolean(existing?.completed));

  if (shouldRemove) {
    if (existing) await prisma.habitLog.delete({ where: { id: existing.id } });
  } else {
    await prisma.habitLog.upsert({
      where: { habitId_date: { habitId, date: day } },
      create: { habitId, date: startOfUtcDay(day), completed: true },
      update: { completed: true },
    });
  }

  const logs = await prisma.habitLog.findMany({
    where: { habitId, completed: true },
    select: { date: true },
  });
  const completedKeys = logs.map((l) => toDateKey(l.date));

  return {
    habitId,
    date: toDateKey(day),
    completed: !shouldRemove,
    currentStreak: calculateCurrentStreak({ habit, completedKeys }),
  };
}

/** Отметки привычки за период — для календаря. */
async function getHabitLogs(userId, habitId, { from, to } = {}) {
  await findOwnedHabit(userId, habitId);

  const where = { habitId, completed: true };
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = parseDateKey(from);
    if (to) where.date.lte = parseDateKey(to);
  }

  const logs = await prisma.habitLog.findMany({ where, orderBy: { date: 'asc' } });
  return logs.map((l) => ({ date: toDateKey(l.date), completed: l.completed }));
}

module.exports = {
  listHabits,
  getHabit,
  createHabit,
  updateHabit,
  deleteHabit,
  archiveHabit,
  toggleHabit,
  getHabitLogs,
  findOwnedHabit,
};
