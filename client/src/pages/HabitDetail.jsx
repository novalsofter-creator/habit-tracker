import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { FullPageLoader } from '../components/ui/Spinner.jsx';
import HabitCalendarModal from '../components/habits/HabitCalendarModal.jsx';
import { CalendarIcon, FlameIcon, PencilIcon, TrashIcon, TrophyIcon } from '../components/ui/Icons.jsx';
import { api, getErrorMessage } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { addDays, formatDateLong, frequencyLabel, pluralDays, toKey, todayKey } from '../utils/date.js';
import { cn } from '../utils/cn.js';

// Карточка записи: отдельная страница одной привычки. URL: /habits/:id
export default function HabitDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [habit, setHabit] = useState(null);
  const [doneDays, setDoneDays] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Один запрос за раз: отметка или удаление
  const [busy, setBusy] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [habitRes, logsRes] = await Promise.all([
        api.get(`/habits/${id}`),
        api.get(`/habits/${id}/logs`),
      ]);
      setHabit(habitRes.data.habit);
      setDoneDays(new Set(logsRes.data.logs.map((log) => log.date)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleToggle() {
    setBusy(true);
    try {
      const { data } = await api.post(`/habits/${id}/toggle`, {});
      setHabit((prev) => ({
        ...prev,
        completedToday: data.completed,
        currentStreak: data.currentStreak,
        totalCompleted: Math.max(0, prev.totalCompleted + (data.completed ? 1 : -1)),
      }));
      setDoneDays((prev) => {
        const next = new Set(prev);
        if (data.completed) next.add(data.date);
        else next.delete(data.date);
        return next;
      });
      if (data.completed) toast.success('Отметка поставлена 🔥');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    setBusy(true);
    try {
      await api.delete(`/habits/${id}`);
      toast.success('Привычка удалена');
      navigate('/habits', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <FullPageLoader label="Загружаем привычку…" />
      </div>
    );
  }

  if (error || !habit) {
    return (
      <EmptyState
        emoji="🍃"
        title="Привычка не найдена"
        description={error || 'Возможно, её удалили или у вас нет к ней доступа.'}
        action={
          <Button as={Link} to="/habits" variant="secondary">
            К списку привычек
          </Button>
        }
      />
    );
  }

  const days = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i - 13));
  const createdKey = toKey(new Date(habit.createdAt));
  const metrics = [
    {
      label: 'Серия',
      value: (
        <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
          <FlameIcon className="h-4 w-4" /> {pluralDays(habit.currentStreak)}
        </span>
      ),
    },
    { label: 'Всего выполнений', value: habit.totalCompleted },
    { label: 'Цель на день', value: habit.goal || '—' },
  ];

  return (
    <div className="space-y-6">
      <BackLink to="/habits">Все привычки</BackLink>

      <Card className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <span
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-3xl"
          style={{ backgroundColor: `${habit.color}1f` }}
          aria-hidden="true"
        >
          {habit.emoji}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title">{habit.title}</h1>
            {habit.isArchived && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                В архиве
              </span>
            )}
          </div>
          <p className="mt-1 text-sm muted">{frequencyLabel(habit)}</p>
          {habit.description && (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">{habit.description}</p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
                <dt className="text-xs muted">{metric.label}</dt>
                <dd className="mt-0.5 font-bold">{metric.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-3 text-xs muted">
            Создана {formatDateLong(new Date(habit.createdAt))}
            {habit.scheduledToday ? ' · сегодня по расписанию' : ' · сегодня не запланирована'}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:w-44">
          <Button onClick={handleToggle} loading={busy} variant={habit.completedToday ? 'secondary' : 'primary'}>
            {habit.completedToday ? 'Снять отметку' : 'Отметить сегодня'}
          </Button>
          <Button as={Link} to={`/habits/${habit.id}/edit`} variant="secondary">
            <PencilIcon className="h-4 w-4" /> Изменить
          </Button>
          <Button variant="secondary" onClick={() => setCalendarOpen(true)}>
            <CalendarIcon className="h-4 w-4" /> Календарь
          </Button>
          <Button variant="secondary" className="text-rose-600 dark:text-rose-400" onClick={() => setConfirmDelete(true)}>
            <TrashIcon className="h-4 w-4" /> Удалить
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="flex items-center gap-2 font-bold">
          <TrophyIcon className="h-4 w-4 text-brand-500" /> Последние 14 дней
        </h2>
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {days.map((date) => {
            const key = toKey(date);
            const isDone = doneDays.has(key);
            const disabled = key > todayKey() || key < createdKey;
            return (
              <div
                key={key}
                className={cn(
                  'flex aspect-square flex-col items-center justify-center rounded-lg text-[11px] font-semibold',
                  isDone
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400',
                  disabled && 'opacity-40',
                )}
                title={`${formatDateLong(date)}${isDone ? ' — выполнено' : ''}`}
              >
                <span>{date.getDate()}</span>
                <span className="text-[9px] font-normal">{isDone ? '✓' : ''}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs muted">
          Всего отметок: {habit.totalCompleted}. Пропущенный день можно отметить в календаре.
        </p>
      </Card>

      <HabitCalendarModal
        open={calendarOpen}
        habit={habit}
        onClose={() => setCalendarOpen(false)}
        onChanged={load}
      />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        loading={busy}
        title="Удалить привычку?"
        description={`«${habit.title}» и вся история отметок будут удалены безвозвратно.`}
      />
    </div>
  );
}
