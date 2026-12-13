// Работа с датами. Все даты в БД — UTC-полночь.
// Ключ дня — строка "YYYY-MM-DD": по ней удобно сравнивать и строить графики.

const DAY_MS = 24 * 60 * 60 * 1000;

/** Приводит произвольную дату к UTC-полуночи. */
function startOfUtcDay(input) {
  const d = new Date(input);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

/** "2026-12-13T00:00:00.000Z" → "2026-12-13" */
function toDateKey(input) {
  return startOfUtcDay(input).toISOString().slice(0, 10);
}

/** "2026-12-13" → Date(UTC 00:00) */
function parseDateKey(key) {
  const isKey = /^\d{4}-\d{2}-\d{2}$/.test(key);
  if (!isKey) return null;
  const d = new Date(`${key}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Прибавить (или вычесть) дни. */
function addDays(date, days) {
  return new Date(startOfUtcDay(date).getTime() + days * DAY_MS);
}

/** ISO-номер дня недели: 1 — понедельник, 7 — воскресенье. */
function isoWeekday(date) {
  const day = startOfUtcDay(date).getUTCDay();
  return day === 0 ? 7 : day;
}

/** Список ключей дней: от from до to включительно. */
function dateRange(from, to) {
  const keys = [];
  let cursor = startOfUtcDay(from);
  const end = startOfUtcDay(to);
  while (cursor <= end) {
    keys.push(toDateKey(cursor));
    cursor = addDays(cursor, 1);
  }
  return keys;
}

/** Сегодняшняя дата по UTC. */
function today() {
  return startOfUtcDay(new Date());
}

const WEEKDAY_LABELS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

module.exports = {
  DAY_MS,
  startOfUtcDay,
  toDateKey,
  parseDateKey,
  addDays,
  isoWeekday,
  dateRange,
  today,
  WEEKDAY_LABELS,
};
