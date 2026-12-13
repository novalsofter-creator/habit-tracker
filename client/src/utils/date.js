// Клиентские утилиты дат. Ключ дня — локальный "YYYY-MM-DD",
// ровно в таком формате его ждёт API.

const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEKDAYS_FULL = [
  'Понедельник',
  'Вторник',
  'Среда',
  'Четверг',
  'Пятница',
  'Суббота',
  'Воскресенье',
];
const MONTHS = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];
const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

/** Date → "2026-12-13" по локальному времени. */
export function toKey(date = new Date()) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** "2026-12-13" → Date в локальной зоне (полночь). */
export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const todayKey = () => toKey(new Date());

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a, b) {
  return toKey(a) === toKey(b);
}

/** "13 декабря 2026" */
export function formatDateLong(date = new Date()) {
  const d = new Date(date);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "13.12.2026" */
export function formatDateShort(date = new Date()) {
  const d = new Date(date);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

/** 1–7 (1 = Пн) */
export function isoWeekday(date) {
  const day = new Date(date).getDay();
  return day === 0 ? 7 : day;
}

export function weekdayLabel(date) {
  return WEEKDAYS_FULL[isoWeekday(date) - 1];
}

export function weekdayShort(index) {
  // index 1..7
  return WEEKDAYS_SHORT[index - 1];
}

/** Склонение: 1 день, 2 дня, 5 дней */
export function pluralDays(n) {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return `${n} дней`;
  if (last === 1) return `${n} день`;
  if (last >= 2 && last <= 4) return `${n} дня`;
  return `${n} дней`;
}

/** "Сегодня" / "Вчера" / "13.12.2026" */
export function relativeDayLabel(key) {
  const today = todayKey();
  if (key === today) return 'Сегодня';
  if (key === toKey(addDays(new Date(), -1))) return 'Вчера';
  return formatDateShort(fromKey(key));
}

/** Сетка месяца: 6 недель по 7 дней (с пустыми ячейками). */
export function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const MONTH_NAMES = MONTHS_NOMINATIVE;
export const WEEKDAYS_SHORT_LIST = WEEKDAYS_SHORT;

/** Частота в человекочитаемый вид: "Ежедневно" / "Пн, Ср, Пт" */
export function frequencyLabel(habit) {
  if (habit.frequency === 'CUSTOM') {
    const days = String(habit.targetDays || '')
      .split(',')
      .filter(Boolean)
      .map((n) => WEEKDAYS_SHORT[Number(n) - 1])
      .filter(Boolean);
    return days.length ? days.join(', ') : 'По дням';
  }
  return 'Ежедневно';
}
