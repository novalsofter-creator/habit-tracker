import { useCallback, useEffect, useState } from 'react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { SkeletonCard } from '../components/ui/Skeleton.jsx';
import { ShieldIcon, TrashIcon } from '../components/ui/Icons.jsx';
import { api, getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateLong } from '../utils/date.js';
import { cn } from '../utils/cn.js';

// Панель администратора. Права проверяет сервер (403),
// здесь — только заглушка вместо пустой таблицы.
export default function Admin() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // id строки с идущим запросом или строка 'delete' для диалога удаления
  const [busy, setBusy] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const [overviewRes, usersRes] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
      ]);
      setOverview(overviewRes.data);
      setUsers(usersRes.data.users);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  async function changeRole(target) {
    const nextRole = target.role === 'ADMIN' ? 'USER' : 'ADMIN';
    setBusy(target.id);
    try {
      await api.patch(`/admin/users/${target.id}/role`, { role: nextRole });
      toast.success(`Роль изменена: ${nextRole === 'ADMIN' ? 'администратор' : 'пользователь'}`);
      await load({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy('delete');
    try {
      await api.delete(`/admin/users/${deleting.id}`);
      toast.success('Пользователь удалён');
      setDeleting(null);
      await load({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  if (!isAdmin) {
    return (
      <EmptyState
        emoji="🔒"
        title="Нужны права администратора"
        description="Этот раздел доступен только пользователям с ролью ADMIN. Войдите как admin@habit.app."
      />
    );
  }

  const metrics = [
    { label: 'Пользователей', value: overview?.users },
    { label: 'Администраторов', value: overview?.admins },
    { label: 'Привычек', value: overview?.habits },
    { label: 'Отметок', value: overview?.completions },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <ShieldIcon className="h-6 w-6 text-brand-600 dark:text-brand-400" /> Администрирование
          </h1>
          <p className="mt-1 text-sm muted">Все пользователи системы и их активность</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => load()} loading={loading}>
          Обновить
        </Button>
      </header>

      {error && (
        <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading && !overview
          ? [0, 1, 2, 3].map((i) => <SkeletonCard key={i} className="h-24" />)
          : metrics.map((metric) => (
              <Card key={metric.label}>
                <p className="text-xs font-semibold uppercase tracking-wide muted">{metric.label}</p>
                <p className="mt-1 text-3xl font-extrabold tabular-nums">{metric.value ?? '—'}</p>
              </Card>
            ))}
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-bold">Пользователи</h2>
          <span className="text-xs muted">{users.length} всего</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">Имя</th>
                <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                <th scope="col" className="px-5 py-3 font-semibold">Роль</th>
                <th scope="col" className="px-5 py-3 font-semibold">Привычек</th>
                <th scope="col" className="px-5 py-3 font-semibold">Отметок</th>
                <th scope="col" className="px-5 py-3 font-semibold">Регистрация</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((row) => {
                const isSelf = row.id === user.id;
                const isAdminRow = row.role === 'ADMIN';
                return (
                  <tr key={row.id} className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-5 py-3 font-semibold">
                      {row.name}
                      {isSelf && <span className="ml-2 text-xs font-normal muted">(вы)</span>}
                    </td>
                    <td className="px-5 py-3 muted">{row.email}</td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-bold',
                          isAdminRow
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-600/20 dark:text-brand-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
                        )}
                      >
                        {isAdminRow ? 'ADMIN' : 'USER'}
                      </span>
                    </td>
                    <td className="px-5 py-3 tabular-nums">{row.habitsCount}</td>
                    <td className="px-5 py-3 tabular-nums">{row.completionsCount}</td>
                    <td className="px-5 py-3 text-xs muted">{formatDateLong(new Date(row.createdAt))}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={isSelf}
                          loading={busy === row.id}
                          onClick={() => changeRole(row)}
                        >
                          {isAdminRow ? 'Сделать USER' : 'Сделать ADMIN'}
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleting(row)}
                          disabled={isSelf}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-500/10"
                          aria-label={`Удалить пользователя ${row.email}`}
                          title={isSelf ? 'Нельзя удалить себя' : 'Удалить пользователя'}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {users.length === 0 && !loading && (
          <p className="px-5 py-8 text-center text-sm muted">Пользователей нет</p>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={busy === 'delete'}
        title="Удалить пользователя?"
        description={`Аккаунт ${deleting?.email} и все его привычки с историей отметок будут удалены безвозвратно.`}
      />
    </div>
  );
}
