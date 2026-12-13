import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/Icons.jsx';
import { api, getErrorMessage } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import {
  MONTH_NAMES,
  WEEKDAYS_SHORT_LIST,
  fromKey,
  monthGrid,
  toKey,
  todayKey,
} from '../../utils/date.js';
import { cn } from '../../utils/cn.js';

// Календарь привычки: позволяет отметить выполнение за прошедшие дни.
export default function HabitCalendarModal({ open, onClose, habit, onChanged }) {
  const toast = useToast();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [doneDays, setDoneDays] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);

  const createdKey = habit ? toKey(new Date(habit.createdAt)) : null;
  const today = todayKey();

  useEffect(() => {
    if (!open || !habit) return;
    let cancelled = false;

    async function loadLogs() {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/habits/${habit.id}/logs`);
        if (!cancelled) setDoneDays(new Set(data.logs.map((log) => log.date)));
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLogs();
    return () => {
      cancelled = true;
    };
  }, [open, habit]);

  async function toggleDay(date) {
    const key = toKey(date);
    if (key > today || key < createdKey || pending) return;

    setPending(key);
    try {
      const { data } = await api.post(`/habits/${habit.id}/toggle`, { date: key });
      setDoneDays((prev) => {
        const next = new Set(prev);
        if (data.completed) next.add(key);
        else next.delete(key);
        return next;
      });
      onChanged?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPending(null);
    }
  }

  if (!habit) return null;

  const cells = monthGrid(cursor.getFullYear(), cursor.getMonth());
  const isCurrentMonth = cursor.getFullYear() === new Date().getFullYear() && cursor.getMonth() === new Date().getMonth();
  const doneThisMonth = cells.filter((d) => d && doneDays.has(toKey(d))).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${habit.emoji} ${habit.title}`}
      description="Нажмите на день, чтобы отметить или снять выполнение"
      size="sm"
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Предыдущий месяц"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>
        <p className="font-semibold">
          {MONTH_NAMES[cursor.getMonth()]} {cursor.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          disabled={isCurrentMonth}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
          aria-label="Следующий месяц"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase muted">
        {WEEKDAYS_SHORT_LIST.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((date, index) => {
          if (!date) return <span key={`empty-${index}`} />;
          const key = toKey(date);
          const isDone = doneDays.has(key);
          const isFuture = key > today;
          const isBeforeCreate = key < createdKey;

          return (
            <button
              key={key}
              type="button"
              onClick={() => toggleDay(date)}
              disabled={isFuture || isBeforeCreate || pending === key}
              aria-pressed={isDone}
              aria-label={`${key}${isDone ? ', выполнено' : ''}`}
              className={cn(
                'flex aspect-square items-center justify-center rounded-lg text-sm font-medium transition',
                isDone
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800',
                (isFuture || isBeforeCreate) && 'cursor-not-allowed opacity-30',
                key === today && !isDone && 'ring-2 ring-brand-400',
                pending === key && 'opacity-60',
              )}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="mt-3 flex items-center gap-2 text-xs muted">
          <Spinner className="h-3.5 w-3.5" /> Загружаем отметки…
        </div>
      )}
      {error && <p className="mt-3 text-sm text-rose-600 dark:text-rose-400" role="alert">{error}</p>}

      <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-sm dark:bg-slate-800/60">
        <span className="muted">Выполнено за месяц</span>
        <span className="font-bold">{doneThisMonth}</span>
      </div>
    </Modal>
  );
}
