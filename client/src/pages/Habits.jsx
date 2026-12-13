import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import HabitCard from '../components/habits/HabitCard.jsx';
import HabitFormModal from '../components/habits/HabitFormModal.jsx';
import HabitCalendarModal from '../components/habits/HabitCalendarModal.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { SkeletonCard } from '../components/ui/Skeleton.jsx';
import { PlusIcon } from '../components/ui/Icons.jsx';
import { useHabits } from '../hooks/useHabits.js';
import { useToast } from '../context/ToastContext.jsx';
import { api, getErrorMessage } from '../api/client.js';
import { cn } from '../utils/cn.js';

export default function Habits() {
  const toast = useToast();
  const { habits, loading, error, reload } = useHabits({ includeArchived: true });

  const [tab, setTab] = useState('active');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [calendarHabit, setCalendarHabit] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const active = habits.filter((h) => !h.isArchived);
  const archived = habits.filter((h) => h.isArchived);
  const visible = tab === 'active' ? active : archived;

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(habit) {
    setEditing(habit);
    setFormOpen(true);
  }

  async function handleArchive(habit) {
    try {
      await api.patch(`/habits/${habit.id}/archive`, { isArchived: !habit.isArchived });
      toast.success(habit.isArchived ? 'Привычка возвращена из архива' : 'Привычка в архиве');
      reload({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/habits/${deleting.id}`);
      toast.success('Привычка удалена');
      setDeleting(null);
      reload({ silent: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Мои привычки</h1>
          <p className="mt-1 text-sm muted">Создавайте, редактируйте и архивируйте привычки</p>
        </div>
        <Button onClick={openCreate}>
          <PlusIcon className="h-4 w-4" />
          Новая привычка
        </Button>
      </header>

      {/* Переключатель активные/архив */}
      <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-900" role="tablist" aria-label="Фильтр привычек">
        {[
          { key: 'active', label: `Активные (${active.length})` },
          { key: 'archived', label: `Архив (${archived.length})` },
        ].map((item) => (
          <button
            key={item.key}
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-semibold transition',
              tab === item.key
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          emoji={tab === 'active' ? '🌱' : '📦'}
          title={tab === 'active' ? 'Здесь появятся ваши привычки' : 'Архив пуст'}
          description={
            tab === 'active'
              ? 'Начните с одной небольшой привычки. Через месяц вы будете удивлены.'
              : 'Архивированные привычки хранят историю, но не мешают в списке «Сегодня».'
          }
          action={
            tab === 'active' ? (
              <Button onClick={openCreate}>
                <PlusIcon className="h-4 w-4" />
                Создать первую
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onEdit={openEdit}
                onCalendar={setCalendarHabit}
                onArchive={handleArchive}
                onDelete={setDeleting}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <HabitFormModal
        open={formOpen}
        habit={editing}
        onClose={() => setFormOpen(false)}
        onSaved={() => reload({ silent: true })}
      />

      <HabitCalendarModal
        open={Boolean(calendarHabit)}
        habit={calendarHabit}
        onClose={() => setCalendarHabit(null)}
        onChanged={() => reload({ silent: true })}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={busy}
        title="Удалить привычку?"
        description={`«${deleting?.title}» и вся история отметок будут удалены безвозвратно. Если хотите сохранить историю — используйте архив.`}
      />
    </div>
  );
}
