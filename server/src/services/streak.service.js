// ─────────────────────────────────────────────────────────────────────────────
// Сервис стриков (серий). Здесь только «чистые» функции: на вход — привычка и
// список выполненных дней, на выход — число. Благодаря этому логику легко
// покрыть unit-тестами без базы данных.
// ─────────────────────────────────────────────────────────────────────────────
const { toDateKey, startOfUtcDay, addDays, isoWeekday, dateRange } = require('../utils/date');

/** "1,3,5" → [1, 3, 5] */
function parseTargetDays(habit) {
  return String(habit.targetDays || '')
    .split(',')
    .map((n) => Number(n.trim()))
    .filter((n) => n >= 1 && n <= 7);
}

/**
 * Должна ли привычка выполняться в конкретный день.
 * DAILY — всегда, CUSTOM — только в выбранные дни недели.
 */
function isScheduledOn(habit, date) {
  if (habit.frequency === 'CUSTOM') {
    return parseTargetDays(habit).includes(isoWeekday(date));
  }
  return true;
}

/**
 * Текущий стрик привычки.
 *
 * Идём от сегодняшнего дня назад и считаем дни, когда привычка была запланирована
 * и выполнена. Особенность: если сегодняшний день ещё не отмечен, стрик НЕ рвётся —
 * у пользователя есть время до конца дня. Для прошлых дней пропуск = конец серии.
 * Дни, когда привычка не запланирована (CUSTOM), просто пропускаются.
 */
function calculateCurrentStreak({ habit, completedKeys, today = new Date() }) {
  const done = new Set(completedKeys);
  const todayKey = toDateKey(today);
  let streak = 0;
  let cursor = startOfUtcDay(today);

  // Ограничение в 5 лет защищает от бесконечного цикла при ошибке в данных
  for (let i = 0; i < 3650; i += 1) {
    if (isScheduledOn(habit, cursor)) {
      const key = toDateKey(cursor);
      if (done.has(key)) {
        streak += 1;
      } else if (key !== todayKey) {
        break; // пропущен запланированный день — серия закончена
      }
    }
    cursor = addDays(cursor, -1);
  }

  return streak;
}

/**
 * Лучший стрик за всё время: самая длинная серия подряд идущих
 * запланированных выполненных дней.
 */
function calculateBestStreak({ habit, completedKeys, since, today = new Date() }) {
  const done = new Set(completedKeys);
  const start = startOfUtcDay(since || habit.createdAt || today);
  const end = startOfUtcDay(today);
  if (start > end) return 0;

  let best = 0;
  let current = 0;

  for (const key of dateRange(start, end)) {
    const day = new Date(`${key}T00:00:00.000Z`);
    if (!isScheduledOn(habit, day)) continue; // выходной по расписанию — серию не рвёт

    if (done.has(key)) {
      current += 1;
      if (current > best) best = current;
    } else if (key === toDateKey(end)) {
      // Сегодня ещё можно успеть — не обнуляем счётчик
    } else {
      current = 0;
    }
  }

  return best;
}

/**
 * Глобальный стрик: дни подряд, когда выполнена хотя бы одна привычка.
 * Используем «виртуальную ежедневную привычку» без дней отдыха.
 */
function calculateGlobalStreak(completedDayKeys, today = new Date()) {
  return calculateCurrentStreak({
    habit: { frequency: 'DAILY' },
    completedKeys: completedDayKeys,
    today,
  });
}

/** Лучший глобальный стрик (дни подряд с хотя бы одним выполнением). */
function calculateBestGlobalStreak(completedDayKeys, today = new Date()) {
  const done = new Set(completedDayKeys);
  if (done.size === 0) return 0;

  const sorted = [...done].sort();
  let best = 0;
  let current = 0;
  let prev = null;

  for (const key of sorted) {
    const day = new Date(`${key}T00:00:00.000Z`);
    if (prev && (day.getTime() - prev.getTime()) / 86400000 === 1) {
      current += 1;
    } else {
      current = 1;
    }
    if (current > best) best = current;
    prev = day;
  }
  return best;
}

module.exports = {
  parseTargetDays,
  isScheduledOn,
  calculateCurrentStreak,
  calculateBestStreak,
  calculateGlobalStreak,
  calculateBestGlobalStreak,
};
