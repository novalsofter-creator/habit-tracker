import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { quoteOfTheDay } from '../utils/quotes.js';
import {
  ArrowRightIcon,
  ChartIcon,
  FlameIcon,
  MoonIcon,
  SparklesIcon,
  TargetIcon,
  TrophyIcon,
} from '../components/ui/Icons.jsx';

const FEATURES = [
  { icon: FlameIcon, title: 'Серии и стрики', text: 'Считаем дни подряд автоматически — с учётом расписания привычки.' },
  { icon: ChartIcon, title: 'Живые графики', text: 'Процент выполнения, дни недели, распределение и карта активности за год.' },
  { icon: TrophyIcon, title: 'Достижения', text: 'Бейджи за 7 и 30 дней подряд, 100 выполнений и идеальную неделю.' },
  { icon: TargetIcon, title: 'Гибкое расписание', text: 'Каждый день или только выбранные дни недели — с целью на день.' },
  { icon: SparklesIcon, title: 'Приятные детали', text: 'Анимация выполнения, мотивационные цитаты и понятные пустые состояния.' },
  { icon: MoonIcon, title: 'Тёмная тема', text: 'Светлая и тёмная темы с сохранением выбора и адаптацией под телефон.' },
];

// Мини-макет дашборда из CSS — показывает внешний вид приложения без скриншота.
function PreviewMock() {
  const bars = [55, 78, 62, 90, 70, 95, 82];
  return (
    <div className="card overflow-hidden p-0 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 text-xs font-medium muted">habit-tracker · Сегодня</span>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-5">
        <div className="space-y-2.5 sm:col-span-3">
          {[
            { emoji: '💧', title: 'Пить воду', done: true, streak: 17 },
            { emoji: '📚', title: 'Чтение 20 минут', done: true, streak: 12 },
            { emoji: '🏃', title: 'Спорт', done: false, streak: 3 },
          ].map((h) => (
            <div
              key={h.title}
              className={`flex items-center gap-3 rounded-xl border p-3 ${
                h.done ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-500/5' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <span className="text-lg">{h.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{h.title}</p>
                <p className="text-[11px] text-amber-600 dark:text-amber-400">🔥 {h.streak} дней</p>
              </div>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold ${
                  h.done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent dark:border-slate-600'
                }`}
              >
                ✓
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800 sm:col-span-2">
          <p className="text-[11px] font-medium muted">Процент выполнения</p>
          <p className="text-2xl font-extrabold">87%</p>
          <div className="mt-3 flex h-24 items-end gap-1.5">
            {bars.map((v, i) => (
              <motion.span
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${v}%` }}
                transition={{ delay: 0.4 + i * 0.06, duration: 0.4 }}
                className="flex-1 rounded-t bg-gradient-to-t from-brand-500 to-violet-400"
              />
            ))}
          </div>
          <div className="mt-3 flex justify-between text-[10px] muted">
            <span>Пн</span>
            <span>Ср</span>
            <span>Пт</span>
            <span>Вс</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const quote = quoteOfTheDay();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Навигация */}
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-lg shadow-soft" aria-hidden="true">
            🌱
          </span>
          <span className="text-base font-extrabold tracking-tight">
            Habit<span className="text-brand-600 dark:text-brand-400">Tracker</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2" aria-label="Навигация на главной">
          {isAuthenticated ? (
            <Button as={Link} to="/dashboard" size="sm">
              Открыть дэшборд
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost" size="sm">
                Войти
              </Button>
              <Button as={Link} to="/register" size="sm">
                Начать бесплатно
              </Button>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-brand-400/20 blur-3xl dark:bg-brand-600/20" aria-hidden="true" />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:pt-20">
          <div className="mx-auto max-w-2xl text-center">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-600/10 dark:text-brand-300"
            >
              <SparklesIcon className="h-3.5 w-3.5" />
              Учебный fullstack-проект
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl"
            >
              Привычки, которые
              <span className="bg-gradient-to-r from-brand-600 to-violet-500 bg-clip-text text-transparent"> остаются</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-400 sm:text-lg"
            >
              Отмечайте каждый день, следите за сериями и смотрите на красивые графики прогресса.
              Без сложных настроек — создайте первую привычку за минуту.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            >
              <Button as={Link} to={isAuthenticated ? '/dashboard' : '/register'} size="lg" className="w-full sm:w-auto">
                {isAuthenticated ? 'Продолжить' : 'Создать аккаунт'}
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
              <Button as={Link} to="/login" variant="secondary" size="lg" className="w-full sm:w-auto">
                Демо-аккаунт
              </Button>
            </motion.div>

            <p className="mt-3 text-xs muted">Демо: demo@habit.app / demo1234 · 90 дней истории</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mx-auto mt-14 max-w-3xl"
          >
            <PreviewMock />
          </motion.div>
        </div>
      </section>

      {/* Возможности */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Всё, что нужно для прогресса</h2>
          <p className="mt-2 text-sm muted">Шесть причин заглядывать сюда каждый день</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="card p-5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-600/15 dark:text-brand-300">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-bold">{feature.title}</h3>
                <p className="mt-1 text-sm leading-relaxed muted">{feature.text}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Цитата */}
      <section className="mx-auto max-w-4xl px-4 pb-16">
        <div className="rounded-3xl bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-8 text-center text-white sm:p-12">
          <p className="mx-auto max-w-2xl text-xl font-semibold leading-relaxed sm:text-2xl">«{quote.text}»</p>
          <p className="mt-3 text-sm font-medium text-white/70">— {quote.author}</p>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm muted sm:flex-row">
          <p>© {new Date().getFullYear()} Habit Tracker · учебный проект</p>
          <p>React 18 · Express · Prisma · SQLite · Chart.js</p>
        </div>
      </footer>
    </div>
  );
}
