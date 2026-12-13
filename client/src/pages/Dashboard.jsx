import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useHabits } from '../hooks/useHabits.js';
import { api, getErrorMessage } from '../api/client.js';
import HabitRow from '../components/habits/HabitRow.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { SkeletonCard } from '../components/ui/Skeleton.jsx';
import { FlameIcon, PlusIcon, QuoteIcon, TargetIcon, TrendingUpIcon } from '../components/ui/Icons.jsx';
import { formatDateLong, pluralDays, weekdayLabel } from '../utils/date.js';
import { quoteOfTheDay } from '../utils/quotes.js';

// Полукруглый индикатор прогресса дня.
function ProgressRing({ value }) {
  const radius = 54;
  const circumference = Math.PI * radius; // половина окружности
  const offset = circumference - (Math.min(100, value) / 100) * circumference;

  return (
    <div className="relative flex h-36 w-40 items-end justify-center">
      <svg viewBox="0 0 140 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d="M16 70 A54 54 0 0 1 124 70" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" className="text-slate-100 dark:text-slate-800" />
        <motion.path
          d="M16 70 A54 54 0 0 1 124 70"
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
      <div className="relative pb-1 text-center">
        <p className="text-3xl font-extrabold tabular-nums">{value}%</p>
        <p className="text-xs muted">выполнено</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const { habits, setHabits, loading, error, reload } = useHabits();
  const [overview, setOverview] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    api
      .get('/stats/overview')
      .then(({ data }) => setOverview(data))
      .catch(() => {});
  }, [habits.length]);

  const todayHabits = useMemo(
    () => habits.filter((h) => !h.isArchived && h.scheduledToday),
    [habits],
  );
  const completedToday = todayHabits.filter((h) => h.completedToday).length;
  const todayRate = todayHabits.length ? Math.round((completedToday / todayHabits.length) * 100) : 0;
  const quote = quoteOfTheDay();

  async function handleToggle(habit) {
    // Оптимистичное обновление: интерфейс реагирует мгновенно
    const wasDone = habit.completedToday;
    setTogglingId(habit.id);
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id
          ? {
              ...h,
              completedToday: !wasDone,
              currentStreak: Math.max(0, h.currentStreak + (wasDone ? -1 : 1)),
              totalCompleted: Math.max(0, h.totalCompleted + (wasDone ? -1 : 1)),
            }
          : h,
      ),
    );

    try {
      await api.post(`/habits/${habit.id}/toggle`, {});
      // Подтягиваем точные стрики и метрики с сервера
      reload({ silent: true });
      api.get('/stats/overview').then(({ data }) => setOverview(data)).catch(() => {});
      if (!wasDone) toast.success(`«${habit.title}» выполнено! Так держать 🔥`);
    } catch (err) {
      // Откатываем, если сервер ответил ошибкой
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habit.id
            ? { ...h, completedToday: wasDone, currentStreak: habit.currentStreak, totalCompleted: habit.totalCompleted }
            : h,
        ),
      );
      toast.error(getErrorMessage(err));
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium capitalize muted">
            {weekdayLabel(new Date())}, {formatDateLong()}
          </p>
          <h1 className="page-title mt-0.5">
            Привет, {user?.name?.split(' ')[0] || 'друг'} 👋
          </h1>
        </div>
        <Button as={Link} to="/habits/new" variant="soft" size="sm">
          <PlusIcon className="h-4 w-4" />
          Новая привычка
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">Сегодня</h2>
              <p className="mt-0.5 text-sm muted">
                {todayHabits.length === 0
                  ? 'На сегодня привычек нет'
                  : `Осталось выполнить: ${Math.max(0, todayHabits.length - completedToday)} из ${todayHabits.length}`}
              </p>

              <div className="mt-4 flex gap-6">
                <div>
                  <p className="text-2xl font-extrabold">
                    {completedToday}
                    <span className="text-base font-semibold muted">/{todayHabits.length}</span>
                  </p>
                  <p className="text-xs muted">привычек</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                    <FlameIcon className="h-5 w-5" />
                    {overview?.currentStreak ?? 0}
                  </p>
                  <p className="text-xs muted">дней серия</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    <TrendingUpIcon className="h-5 w-5" />
                    {overview?.completionRate ?? 0}%
                  </p>
                  <p className="text-xs muted">за 30 дней</p>
                </div>
              </div>
            </div>

            <div className="self-center">
              <ProgressRing value={todayRate} />
            </div>
          </Card>

          <div className="space-y-2.5">
            {loading &&
              [0, 1, 2].map((i) => <SkeletonCard key={i} className="h-[86px] p-4" />)}

            {!loading && error && (
              <Card className="text-center">
                <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
                <Button className="mt-3" variant="secondary" size="sm" onClick={() => reload()}>
                  Повторить
                </Button>
              </Card>
            )}

            {!loading &&
              !error &&
              todayHabits.map((habit) => (
                <HabitRow
                  key={habit.id}
                  habit={habit}
                  onToggle={handleToggle}
                  disabled={togglingId === habit.id}
                />
              ))}

            {!loading && !error && habits.length === 0 && (
              <EmptyState
                title="Пока нет привычек"
                description="Создайте первую привычку — например, «Пить воду» или «Читать 20 минут»."
                action={
                  <Button as={Link} to="/habits">
                    <PlusIcon className="h-4 w-4" />
                    Добавить привычку
                  </Button>
                }
              />
            )}

            {!loading && !error && habits.length > 0 && todayHabits.length === 0 && (
              <EmptyState
                emoji="🌤️"
                title="Сегодня по расписанию отдых"
                description="Ни одна привычка не запланирована на этот день недели. Загляните в статистику или добавьте новую привычку."
                action={
                  <Button as={Link} to="/statistics" variant="secondary">
                    Смотреть статистику
                  </Button>
                }
              />
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <Card className="bg-gradient-to-br from-brand-600 to-violet-600 text-white dark:border-brand-700">
            <QuoteIcon className="h-6 w-6 text-white/60" />
            <blockquote className="mt-3 text-[15px] font-medium leading-relaxed">«{quote.text}»</blockquote>
            <p className="mt-2 text-xs font-semibold text-white/60">— {quote.author}</p>
          </Card>

          <Card>
            <h3 className="flex items-center gap-2 font-bold">
              <TargetIcon className="h-4 w-4 text-brand-500" />
              Ваш прогресс
            </h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="muted">Лучшая серия</dt>
                <dd className="font-bold">{pluralDays(overview?.bestStreak ?? 0)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="muted">Всего выполнений</dt>
                <dd className="font-bold">{overview?.totalCompletions ?? 0}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="muted">Активных привычек</dt>
                <dd className="font-bold">{overview?.activeHabits ?? habits.length}</dd>
              </div>
            </dl>
            <Button as={Link} to="/statistics" variant="secondary" className="mt-4 w-full" size="sm">
              Подробная статистика
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
