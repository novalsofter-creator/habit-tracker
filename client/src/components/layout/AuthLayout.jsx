import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { quoteOfTheDay } from '../../utils/quotes.js';

// Общий каркас для страниц входа и регистрации.
export default function AuthLayout({ title, subtitle, children, footer }) {
  const quote = quoteOfTheDay();

  return (
    <div className="flex min-h-screen items-stretch bg-slate-50 dark:bg-slate-950">
      {/* Левая декоративная панель — только на больших экранах */}
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-brand-600 via-violet-600 to-fuchsia-600 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />

        <Link to="/" className="relative flex items-center gap-2.5 text-lg font-extrabold text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-xl backdrop-blur" aria-hidden="true">
            🌱
          </span>
          HabitTracker
        </Link>

        <div className="relative max-w-md">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl font-extrabold leading-tight text-white"
          >
            Маленькие шаги.
            <br />
            Большие перемены.
          </motion.h2>
          <p className="mt-4 text-base leading-relaxed text-white/80">
            Отмечайте привычки, следите за сериями и смотрите, как растут ваши графики.
          </p>

          <figure className="mt-10 rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur">
            <blockquote className="text-sm italic leading-relaxed text-white/90">«{quote.text}»</blockquote>
            <figcaption className="mt-2 text-xs font-semibold text-white/60">— {quote.author}</figcaption>
          </figure>
        </div>

        <p className="relative text-xs text-white/50">
          Учебный проект по курсу «Frontend и Backend разработка»
        </p>
      </div>

      {/* Форма */}
      <div className="flex w-full flex-col justify-center px-4 py-10 sm:px-8 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg text-white" aria-hidden="true">
              🌱
            </span>
            <span className="text-base font-extrabold">
              Habit<span className="text-brand-600 dark:text-brand-400">Tracker</span>
            </span>
          </Link>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm muted">{subtitle}</p>

            <div className="mt-7">{children}</div>

            {footer && <div className="mt-6 text-center text-sm muted">{footer}</div>}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
