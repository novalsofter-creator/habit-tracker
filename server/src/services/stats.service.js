// Сервис статистики: метрики, графики, тепловая карта, достижения, CSV.
const prisma = require('../lib/prisma');
const { toDateKey, startOfUtcDay, addDays, isoWeekday, dateRange, today: getToday, WEEKDAY_LABELS } = require('../utils/date');
const {
  isScheduledOn,
  calculateCurrentStreak,
  calculateBestStreak,
  calculateGlobalStreak,
  calculateBestGlobalStreak,
} = require('./streak.service');

const MS_DAY = 86400000;

/** Все привычки пользователя с выполненными отметками. */
async function loadHabits(userId, { includeArchived = false } = {}) {
  return prisma.habit.findMany({
    where: { userId, ...(includeArchived ? {} : { isArchived: false }) },
    include: { logs: { where: { completed: true }, select: { date: true } } },
    orderBy: { createdAt: 'asc' },
  });
}

/** Множество выполненных дней привычки: Set<"YYYY-MM-DD">. */
function completedSet(habit) {
  return new Set(habit.logs.map((log) => toDateKey(log.date)));
}

/**
 * Сколько раз привычка была запланирована в периоде [from, to].
 * Учитываем дату создания: до неё привычки не существовало.
 */
function scheduledDays(habit, from, to) {
  const created = startOfUtcDay(habit.createdAt);
  const start = created > startOfUtcDay(from) ? created : startOfUtcDay(from);
  if (start > startOfUtcDay(to)) return 0;

  let count = 0;
  for (const key of dateRange(start, to)) {
    if (isScheduledOn(habit, new Date(`${key}T00:00:00.000Z`))) count += 1;
  }
  return count;
}

/** Выполнения привычки в периоде [from, to]. */
function completedInRange(habit, from, to, done = completedSet(habit)) {
  const fromKey = toDateKey(from);
  const toKey = toDateKey(to);
  let count = 0;
  for (const key of done) {
    if (key >= fromKey && key <= toKey) count += 1;
  }
  return count;
}

const percent = (part, total) => (total > 0 ? Math.round((part / total) * 100) : 0);

// ─────────────────────────────────────────────────────────── OVERVIEW
async function getOverview(userId) {
  const habits = await loadHabits(userId);
  const today = getToday();
  const todayKey = toDateKey(today);
  const from30 = addDays(today, -29);

  // Глобальные серии считаем по дням, где выполнена хотя бы одна привычка
  const allCompletedDays = new Set();
  habits.forEach((h) => completedSet(h).forEach((k) => allCompletedDays.add(k)));

  let scheduledTotal = 0;
  let completedTotal = 0;
  let totalCompletions = 0;
  let scheduledToday = 0;
  let completedToday = 0;

  const habitStats = habits.map((habit) => {
    const done = completedSet(habit);
    const scheduled = scheduledDays(habit, from30, today);
    const completed30 = completedInRange(habit, from30, today, done);

    scheduledTotal += scheduled;
    completedTotal += completed30;
    totalCompletions += done.size;

    const isScheduledToday = isScheduledOn(habit, today);
    if (isScheduledToday) scheduledToday += 1;
    if (done.has(todayKey)) completedToday += 1;

    return {
      id: habit.id,
      title: habit.title,
      emoji: habit.emoji,
      color: habit.color,
      frequency: habit.frequency,
      targetDays: habit.targetDays,
      isArchived: habit.isArchived,
      totalCompleted: done.size,
      currentStreak: calculateCurrentStreak({ habit, completedKeys: done, today }),
      bestStreak: calculateBestStreak({ habit, completedKeys: done, since: habit.createdAt, today }),
      // Процент за последние 30 дней: выполнено / запланировано
      completionRate: percent(completed30, scheduled),
      scheduledToday: isScheduledToday,
      completedToday: done.has(todayKey),
    };
  });

  return {
    currentStreak: calculateGlobalStreak([...allCompletedDays], today),
    bestStreak: calculateBestGlobalStreak([...allCompletedDays], today),
    completionRate: percent(completedTotal, scheduledTotal),
    totalCompletions,
    activeHabits: habits.length,
    today: {
      date: todayKey,
      scheduled: scheduledToday,
      completed: completedToday,
      rate: percent(completedToday, scheduledToday),
    },
    // Сортировка для карточек прогресса: лучшие привычки выше
    habits: habitStats.sort((a, b) => b.completionRate - a.completionRate),
  };
}

// ─────────────────────────────────────────────────────────── LINE CHART
/**
 * Процент выполнения по дням за N дней.
 * Возвращает точки: { date, label, scheduled, completed, rate }.
 */
async function getChart(userId, days) {
  const habits = await loadHabits(userId);
  const today = getToday();
  const from = addDays(today, -(days - 1));
  const keys = dateRange(from, today);

  const points = keys.map((key) => {
    const day = new Date(`${key}T00:00:00.000Z`);
    let scheduled = 0;
    let completed = 0;

    for (const habit of habits) {
      // Привычка не учитывается до дня своего создания
      if (startOfUtcDay(habit.createdAt) > day) continue;
      if (!isScheduledOn(habit, day)) continue;

      scheduled += 1;
      if (completedSet(habit).has(key)) completed += 1;
    }

    return {
      date: key,
      // Короткая подпись для оси X: "13.12"
      label: `${key.slice(8, 10)}.${key.slice(5, 7)}`,
      scheduled,
      completed,
      rate: percent(completed, scheduled),
    };
  });

  return { range: days, points };
}

// ─────────────────────────────────────────────────────────── WEEKDAYS
/** Выполнение по дням недели за последние 90 дней. */
async function getWeekdays(userId) {
  const habits = await loadHabits(userId);
  const today = getToday();
  const from = addDays(today, -89);

  const buckets = Array.from({ length: 7 }, (_, i) => ({
    weekday: i + 1,
    label: WEEKDAY_LABELS[i],
    scheduled: 0,
    completed: 0,
    rate: 0,
  }));

  for (const key of dateRange(from, today)) {
    const day = new Date(`${key}T00:00:00.000Z`);
    const bucket = buckets[isoWeekday(day) - 1];

    for (const habit of habits) {
      if (startOfUtcDay(habit.createdAt) > day) continue;
      if (!isScheduledOn(habit, day)) continue;
      bucket.scheduled += 1;
      if (completedSet(habit).has(key)) bucket.completed += 1;
    }
  }

  buckets.forEach((b) => {
    b.rate = percent(b.completed, b.scheduled);
  });

  return buckets;
}

// ─────────────────────────────────────────────────────────── HEATMAP
/** Активность за последний год: 365 дней, как в GitHub contributions. */
async function getHeatmap(userId) {
  const habits = await loadHabits(userId, { includeArchived: true });
  const today = getToday();
  const from = addDays(today, -364);

  // Считаем количество выполненных привычек на каждый день
  const counter = new Map();
  for (const habit of habits) {
    for (const key of completedSet(habit)) {
      if (key > toDateKey(today)) continue;
      counter.set(key, (counter.get(key) || 0) + 1);
    }
  }

  const days = dateRange(from, today).map((key) => ({
    date: key,
    count: counter.get(key) || 0,
  }));

  // Максимум нужен клиенту для раскраски уровней
  const max = days.reduce((m, d) => Math.max(m, d.count), 0);
  return { days, max, total: days.reduce((s, d) => s + d.count, 0) };
}

// ─────────────────────────────────────────────────────────── ACHIEVEMENTS
/** Бейджи-достижения. unlocked — открыт ли бейдж. */
async function getAchievements(userId) {
  const habits = await loadHabits(userId, { includeArchived: true });
  const today = getToday();
  const todayKey = toDateKey(today);

  const allDays = new Set();
  let total = 0;
  let bestStreak = 0;
  let perfectWeek = false;

  for (const habit of habits) {
    const done = completedSet(habit);
    total += done.size;
    done.forEach((k) => allDays.add(k));
    bestStreak = Math.max(bestStreak, calculateBestStreak({ habit, completedKeys: done, since: habit.createdAt, today }));
  }
  bestStreak = Math.max(bestStreak, calculateBestGlobalStreak([...allDays], today));

  // «Идеальная неделя»: 7 дней подряд, когда выполнено всё запланированное
  const overview = await getOverview(userId);
  const chart = await getChart(userId, 7);
  perfectWeek = chart.points.length === 7 && chart.points.every((p) => p.scheduled > 0 && p.rate === 100);

  const defs = [
    { key: 'first', icon: '🌱', title: 'Первый шаг', description: 'Отметить первую привычку' },
    { key: 'streak7', icon: '🔥', title: '7 дней подряд', description: 'Неделя без пропусков' },
    { key: 'streak30', icon: '🏆', title: '30 дней подряд', description: 'Месяц дисциплины' },
    { key: 'total100', icon: '💯', title: '100 выполнений', description: 'Сотня отметок' },
    { key: 'perfectWeek', icon: '⭐', title: 'Идеальная неделя', description: '7 дней по 100%' },
    { key: 'fiveHabits', icon: '🧩', title: 'Коллекционер', description: '5 привычек одновременно' },
  ];

  const unlockedMap = {
    first: total >= 1,
    streak7: bestStreak >= 7,
    streak30: bestStreak >= 30,
    total100: total >= 100,
    perfectWeek,
    fiveHabits: habits.length >= 5,
  };

  return {
    totalCompletions: total,
    bestStreak,
    todayActive: allDays.has(todayKey),
    correctToday: overview.today.rate,
    achievements: defs.map((d) => ({ ...d, unlocked: Boolean(unlockedMap[d.key]) })),
    unlockedCount: defs.filter((d) => unlockedMap[d.key]).length,
    totalCount: defs.length,
  };
}

// ─────────────────────────────────────────────────────────── CSV EXPORT
function escapeCsv(value) {
  const str = String(value ?? '');
  return /[",\n;]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/** CSV со всеми отметками: дата, привычка, эмодзи. */
async function exportCsv(userId) {
  const habits = await prisma.habit.findMany({
    where: { userId },
    include: { logs: { where: { completed: true }, orderBy: { date: 'asc' } } },
    orderBy: { createdAt: 'asc' },
  });

  const rows = [['date', 'habit', 'emoji', 'status']];
  for (const habit of habits) {
    for (const log of habit.logs) {
      rows.push([toDateKey(log.date), habit.title, habit.emoji, 'completed']);
    }
  }
  rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

  // BOM нужен, чтобы Excel корректно показал кириллицу
  return '\uFEFF' + rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
}

module.exports = {
  getOverview,
  getChart,
  getWeekdays,
  getHeatmap,
  getAchievements,
  exportCsv,
  percent,
  scheduledDays,
  MS_DAY,
};
