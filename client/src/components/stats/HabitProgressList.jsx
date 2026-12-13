import ProgressBar from '../ui/ProgressBar.jsx';
import { FlameIcon } from '../ui/Icons.jsx';
import { pluralDays } from '../../utils/date.js';

// Прогресс-бары по каждой привычке + серия и количество выполнений.
export default function HabitProgressList({ habits = [] }) {
  return (
    <ul className="space-y-4">
      {habits.map((habit) => (
        <li key={habit.id}>
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg"
              style={{ backgroundColor: `${habit.color}1f` }}
              aria-hidden="true"
            >
              {habit.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-semibold">{habit.title}</p>
                <p className="shrink-0 text-sm font-bold tabular-nums">{habit.completionRate}%</p>
              </div>
              <ProgressBar className="mt-1.5" value={habit.completionRate} color={habit.color} height="h-1.5" />
              <div className="mt-1 flex items-center gap-3 text-[11px] muted">
                <span className="inline-flex items-center gap-1">
                  <FlameIcon className="h-3 w-3 text-amber-500" />
                  {pluralDays(habit.currentStreak)}
                </span>
                <span>{habit.totalCompleted} всего</span>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
