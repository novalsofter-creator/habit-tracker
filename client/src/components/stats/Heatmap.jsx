import { useMemo } from 'react';
import { MONTH_NAMES, fromKey, isoWeekday, toKey } from '../../utils/date.js';
import { cn } from '../../utils/cn.js';

// Тепловая карта активности в стиле GitHub contributions.
// Колонка = неделя, строка = день недели (Пн…Вс).
const CELL = 11;
const GAP = 3;

export default function Heatmap({ days = [], max = 0 }) {
  const { weeks, monthLabels } = useMemo(() => {
    if (!days.length) return { weeks: [], monthLabels: [] };

    const cells = days.map((d) => ({ ...d, weekday: isoWeekday(fromKey(d.date)) }));

    // Добиваем начало первой недели пустыми ячейками (неделя начинается с Пн)
    const padded = [...Array(cells[0].weekday - 1).fill(null), ...cells];

    const result = [];
    for (let i = 0; i < padded.length; i += 7) {
      result.push(padded.slice(i, i + 7));
    }

    // Подписи месяцев: ставим над первой неделей, где начался новый месяц
    const labels = [];
    let lastMonth = null;
    result.forEach((week, index) => {
      const firstDay = week.find(Boolean);
      if (!firstDay) return;
      const month = Number(firstDay.date.slice(5, 7)) - 1;
      if (lastMonth !== null && month !== lastMonth) {
        labels.push({ index, label: MONTH_NAMES[month] });
      }
      lastMonth = month;
    });

    return { weeks: result, monthLabels: labels };
  }, [days]);

  function levelClass(count) {
    if (!count) return 'bg-slate-100 dark:bg-slate-800';
    const ratio = max > 0 ? count / max : 0;
    if (ratio <= 0.25) return 'bg-emerald-200 dark:bg-emerald-900';
    if (ratio <= 0.5) return 'bg-emerald-300 dark:bg-emerald-700';
    if (ratio <= 0.75) return 'bg-emerald-500 dark:bg-emerald-600';
    return 'bg-emerald-600 dark:bg-emerald-400';
  }

  if (!days.length) {
    return <p className="py-8 text-center text-sm muted">Нет данных для карты активности</p>;
  }

  const total = days.reduce((sum, d) => sum + d.count, 0);

  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex flex-col" style={{ minWidth: weeks.length * (CELL + GAP) }}>
          {/* Подписи месяцев */}
          <div className="relative mb-1 h-4" style={{ marginLeft: 24 }}>
            {monthLabels.map(({ index, label }) => (
              <span
                key={`${label}-${index}`}
                className="absolute text-[10px] text-slate-400 dark:text-slate-500"
                style={{ left: index * (CELL + GAP) }}
              >
                {label.slice(0, 3)}
              </span>
            ))}
          </div>

          <div className="flex gap-[3px]">
            {/* Подписи дней недели */}
            <div className="mr-1 flex flex-col gap-[3px] text-[10px] leading-[11px] text-slate-400 dark:text-slate-500">
              {['Пн', '', 'Ср', '', 'Пт', '', 'Вс'].map((d, i) => (
                <span key={i} style={{ height: CELL }}>
                  {d}
                </span>
              ))}
            </div>

            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, di) => {
                  const day = week[di];
                  if (!day) return <span key={di} style={{ width: CELL, height: CELL }} />;
                  return (
                    <span
                      key={day.date}
                      className={cn('rounded-[2px] transition-transform hover:scale-125', levelClass(day.count))}
                      style={{ width: CELL, height: CELL }}
                      title={`${day.date}: ${day.count} ${day.count === 1 ? 'выполнение' : 'выполнений'}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {/* Легенда */}
          <div className="mt-3 flex items-center justify-between text-[11px] muted">
            <span>{total} выполнений за год</span>
            <span className="flex items-center gap-1">
              Меньше
              {['bg-slate-100 dark:bg-slate-800', 'bg-emerald-200 dark:bg-emerald-900', 'bg-emerald-300 dark:bg-emerald-700', 'bg-emerald-500 dark:bg-emerald-600', 'bg-emerald-600 dark:bg-emerald-400'].map(
                (c, i) => (
                  <span key={i} className={cn('rounded-[2px]', c)} style={{ width: CELL, height: CELL }} />
                ),
              )}
              Больше
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
