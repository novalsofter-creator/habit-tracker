import { useState } from 'react';
import { motion } from 'framer-motion';
import ConfettiBurst from './ConfettiBurst.jsx';
import { CheckIcon, FlameIcon } from '../ui/Icons.jsx';
import { cn } from '../../utils/cn.js';
import { frequencyLabel, pluralDays } from '../../utils/date.js';

// Строка привычки на экране «Сегодня»: эмодзи, название, стрик и чекбокс.
export default function HabitRow({ habit, onToggle, disabled = false }) {
  const [burst, setBurst] = useState(false);
  const done = habit.completedToday;

  async function handleToggle() {
    if (disabled) return;
    if (!done) {
      setBurst(true);
      window.setTimeout(() => setBurst(false), 800);
    }
    await onToggle(habit);
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'group flex items-center gap-3 rounded-2xl border p-3.5 transition-colors sm:gap-4 sm:p-4',
        done
          ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/50 dark:bg-emerald-500/5'
          : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-brand-50/30 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-900/60 dark:hover:bg-slate-800/60',
      )}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl"
        style={{ backgroundColor: `${habit.color}1f` }}
        aria-hidden="true"
      >
        {habit.emoji}
      </span>

      <div className="min-w-0 flex-1">
        <p className={cn('truncate font-semibold', done && 'text-emerald-900 dark:text-emerald-200')}>
          {habit.title}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs muted">
          <span>{frequencyLabel(habit)}</span>
          {habit.currentStreak > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
                <FlameIcon className="h-3.5 w-3.5" />
                {pluralDays(habit.currentStreak)}
              </span>
            </>
          )}
        </div>
      </div>

      <motion.button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        whileTap={{ scale: 0.9 }}
        className={cn(
          'relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          done
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 text-transparent hover:border-brand-500 hover:text-brand-300 dark:border-slate-600',
          disabled && 'cursor-not-allowed opacity-60',
        )}
        aria-pressed={done}
        aria-label={done ? `Снять отметку: ${habit.title}` : `Отметить: ${habit.title}`}
      >
        <CheckIcon className="h-5 w-5" />
        {done && <span className="absolute inset-0 rounded-full bg-emerald-400/60 animate-pulseRing" key={habit.id} />}
        <ConfettiBurst show={burst} />
      </motion.button>
    </motion.div>
  );
}
