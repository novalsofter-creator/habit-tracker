import { NavLink, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import {
  ChartIcon,
  HomeIcon,
  ListIcon,
  LogoutIcon,
  MoonIcon,
  SettingsIcon,
  ShieldIcon,
  SunIcon,
} from '../ui/Icons.jsx';
import { cn } from '../../utils/cn.js';

// adminOnly — пункт виден только администратору
export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Сегодня', icon: HomeIcon },
  { to: '/habits', label: 'Привычки', icon: ListIcon },
  { to: '/statistics', label: 'Статистика', icon: ChartIcon },
  { to: '/settings', label: 'Настройки', icon: SettingsIcon },
  { to: '/admin', label: 'Админ', icon: ShieldIcon, adminOnly: true },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'ADMIN');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/80">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4" aria-label="Основная навигация">
        <Link to="/dashboard" className="flex items-center gap-2.5 rounded-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-lg shadow-soft" aria-hidden="true">
            🌱
          </span>
          <span className="hidden text-base font-extrabold tracking-tight sm:block">
            Habit<span className="text-brand-600 dark:text-brand-400">Tracker</span>
          </span>
        </Link>

        {/* Ссылки для десктопа */}
        <ul className="hidden items-center gap-1 md:flex">
          {items.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            aria-label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            title={isDark ? 'Светлая тема' : 'Тёмная тема'}
          >
            <motion.span key={isDark ? 'moon' : 'sun'} initial={{ rotate: -30, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}>
              {isDark ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </motion.span>
          </button>

          <div className="hidden items-center gap-2 border-l border-slate-200 pl-2 sm:flex dark:border-slate-800">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-600/20 dark:text-brand-300" aria-hidden="true">
              {user?.name?.trim()?.charAt(0)?.toUpperCase() || '?'}
            </span>
            <span className="max-w-[9rem] truncate text-sm font-semibold">{user?.name}</span>
            <button
              type="button"
              onClick={logout}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10"
              aria-label="Выйти из аккаунта"
              title="Выйти"
            >
              <LogoutIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
