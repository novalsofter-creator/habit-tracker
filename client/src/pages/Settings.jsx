import { useState } from 'react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { downloadCsv } from '../api/client.js';
import { formatDateLong } from '../utils/date.js';
import { DownloadIcon, LogoutIcon, MailIcon, MoonIcon, SunIcon, UserIcon } from '../components/ui/Icons.jsx';
import { cn } from '../utils/cn.js';

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      await downloadCsv();
      toast.success('CSV-файл скачан');
    } catch {
      toast.error('Не удалось скачать CSV');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header>
        <h1 className="page-title">Настройки</h1>
        <p className="mt-1 text-sm muted">Профиль, тема и данные</p>
      </header>

      <Card>
        <h2 className="font-bold">Профиль</h2>
        <div className="mt-4 flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 text-xl font-extrabold text-white">
            {user?.name?.trim()?.charAt(0)?.toUpperCase() || '?'}
          </span>
          <div>
            <p className="font-bold">{user?.name}</p>
            <p className="text-sm muted">В аккаунте с {user?.createdAt ? formatDateLong(new Date(user.createdAt)) : '—'}</p>
          </div>
        </div>

        <dl className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
          <div className="flex items-center gap-3">
            <UserIcon className="h-4 w-4 text-slate-400" />
            <dt className="w-20 muted">Имя</dt>
            <dd className="font-medium">{user?.name}</dd>
          </div>
          <div className="flex items-center gap-3">
            <MailIcon className="h-4 w-4 text-slate-400" />
            <dt className="w-20 muted">Email</dt>
            <dd className="truncate font-medium">{user?.email}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="font-bold">Внешний вид</h2>
        <p className="mt-1 text-sm muted">Тема сохраняется в браузере и применяется при следующем визите</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { value: 'light', label: 'Светлая', icon: SunIcon },
            { value: 'dark', label: 'Тёмная', icon: MoonIcon },
          ].map((option) => {
            const Icon = option.icon;
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                aria-pressed={active}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-semibold transition',
                  active
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-300'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                )}
              >
                <Icon className="h-5 w-5" />
                {option.label}
              </button>
            );
          })}
        </div>
      </Card>

      <Card>
        <h2 className="font-bold">Данные</h2>
        <p className="mt-1 text-sm muted">
          Экспорт всех отметок в CSV подходит для Excel и Google Sheets.
        </p>
        <Button variant="secondary" className="mt-4" onClick={handleExport} loading={exporting}>
          <DownloadIcon className="h-4 w-4" />
          Скачать CSV
        </Button>
      </Card>

      <Card>
        <h2 className="font-bold">Аккаунт</h2>
        <p className="mt-1 text-sm muted">Выйти на этом устройстве. Токен будет удалён из браузера.</p>
        <Button variant="danger" className="mt-4" onClick={logout}>
          <LogoutIcon className="h-4 w-4" />
          Выйти из аккаунта
        </Button>
      </Card>

      <p className="pb-4 text-center text-xs muted">
        Habit Tracker · React 18 + Express + Prisma + SQLite · учебный проект
      </p>
    </div>
  );
}
