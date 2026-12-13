// Unit-тесты расчёта стриков (без БД).
const {
  calculateCurrentStreak,
  calculateBestStreak,
  calculateGlobalStreak,
  isScheduledOn,
} = require('../src/services/streak.service');
const { addDays, toDateKey, startOfUtcDay } = require('../src/utils/date');

const TODAY = new Date('2026-12-13T00:00:00.000Z'); // воскресенье
const daysAgo = (n) => toDateKey(addDays(TODAY, -n));

const daily = { frequency: 'DAILY', targetDays: null, createdAt: addDays(TODAY, -60) };

describe('isScheduledOn', () => {
  test('DAILY запланирована на любой день', () => {
    expect(isScheduledOn(daily, TODAY)).toBe(true);
  });

  test('CUSTOM срабатывает только в выбранные дни (1 = понедельник)', () => {
    const habit = { frequency: 'CUSTOM', targetDays: '1,3,5' };
    const monday = new Date('2026-12-14T00:00:00.000Z');
    const tuesday = new Date('2026-12-15T00:00:00.000Z');
    expect(isScheduledOn(habit, monday)).toBe(true);
    expect(isScheduledOn(habit, tuesday)).toBe(false);
  });
});

describe('calculateCurrentStreak', () => {
  test('считает выполненные дни подряд, включая сегодня', () => {
    const keys = [daysAgo(0), daysAgo(1), daysAgo(2)];
    expect(calculateCurrentStreak({ habit: daily, completedKeys: keys, today: TODAY })).toBe(3);
  });

  test('сегодня не отмечено — стрик не рвётся', () => {
    const keys = [daysAgo(1), daysAgo(2), daysAgo(3)];
    expect(calculateCurrentStreak({ habit: daily, completedKeys: keys, today: TODAY })).toBe(3);
  });

  test('пропуск вчерашнего дня обнуляет стрик', () => {
    const keys = [daysAgo(0), daysAgo(2), daysAgo(3)];
    expect(calculateCurrentStreak({ habit: daily, completedKeys: keys, today: TODAY })).toBe(1);
  });

  test('для CUSTOM дни отдыха не рвут серию', () => {
    // Привычка только по понедельникам и пятницам
    const habit = { frequency: 'CUSTOM', targetDays: '1,5', createdAt: addDays(TODAY, -60) };
    // Пятница 11.12 и понедельник 07.12 выполнены, между ними выходные
    const keys = ['2026-12-11', '2026-12-07'];
    expect(calculateCurrentStreak({ habit, completedKeys: keys, today: TODAY })).toBe(2);
  });

  test('для CUSTOM пропуск запланированного дня рвёт серию', () => {
    const habit = { frequency: 'CUSTOM', targetDays: '1,3,5', createdAt: addDays(TODAY, -60) };
    // Пятница 11.12 выполнена, но среда 09.12 пропущена
    const keys = ['2026-12-11', '2026-12-07'];
    expect(calculateCurrentStreak({ habit, completedKeys: keys, today: TODAY })).toBe(1);
  });

  test('без отметок стрик 0', () => {
    expect(calculateCurrentStreak({ habit: daily, completedKeys: [], today: TODAY })).toBe(0);
  });
});

describe('calculateBestStreak', () => {
  test('находит самую длинную серию', () => {
    const keys = [daysAgo(10), daysAgo(9), daysAgo(8), daysAgo(7), daysAgo(5), daysAgo(4)];
    const best = calculateBestStreak({
      habit: daily,
      completedKeys: keys,
      since: addDays(TODAY, -20),
      today: TODAY,
    });
    expect(best).toBe(4);
  });
});

describe('calculateGlobalStreak', () => {
  test('считает дни с хотя бы одним выполнением', () => {
    const keys = [daysAgo(0), daysAgo(1), daysAgo(2)];
    expect(calculateGlobalStreak(keys, TODAY)).toBe(3);
  });
});
