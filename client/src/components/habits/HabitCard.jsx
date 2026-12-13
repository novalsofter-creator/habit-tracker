import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArchiveIcon, CalendarIcon, FlameIcon, PencilIcon, TrashIcon } from '../ui/Icons.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import { frequencyLabel, pluralDays } from '../../utils/date.js';

// Карточка на странице «Привычки»: данные + действия.
export default function HabitCard({ habit, onEdit, onCalendar, onArchive, onDelete }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="card flex flex-col p-5"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl"
          style={{ backgroundColor: `${habit.color}1f` }}
          aria-hidden="true"
        >
          {habit.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">
            <Link
              to={`/habits/${habit.id}`}
              className="rounded transition hover:text-brand-600 dark:hover:text-brand-400"
              title={`Открыть карточку «${habit.title}»`}
            >
              {habit.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-xs muted">{frequencyLabel(habit)}</p>
        </div>
        {habit.isArchived && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            В архиве
          </span>
        )}
      </div>

      {habit.description && (
        <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{habit.description}</p>
      )}

      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
          <FlameIcon className="h-4 w-4" />
          {pluralDays(habit.currentStreak)} подряд
        </span>
        <span className="muted">всего: {habit.totalCompleted}</span>
      </div>

      <ProgressBar
        className="mt-2"
        value={Math.min(100, Math.round((habit.currentStreak / 30) * 100))}
        color={habit.color}
        height="h-1.5"
      />

      <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onCalendar(habit)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={`Календарь привычки «${habit.title}»`}
        >
          <CalendarIcon className="h-4 w-4" /> Календарь
        </button>
        <button
          type="button"
          onClick={() => onEdit(habit)}
          className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={`Редактировать привычку «${habit.title}»`}
        >
          <PencilIcon className="h-4 w-4" /> Изменить
        </button>
        <div className="ml-auto flex items-center">
          <button
            type="button"
            onClick={() => onArchive(habit)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={habit.isArchived ? `Вернуть из архива «${habit.title}»` : `Архивировать «${habit.title}»`}
            title={habit.isArchived ? 'Вернуть из архива' : 'В архив'}
          >
            <ArchiveIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(habit)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
            aria-label={`Удалить привычку «${habit.title}»`}
            title="Удалить"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
