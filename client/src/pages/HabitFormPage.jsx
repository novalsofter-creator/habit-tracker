import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { FullPageLoader } from '../components/ui/Spinner.jsx';
import HabitForm from '../components/habits/HabitForm.jsx';
import { ChevronLeftIcon } from '../components/ui/Icons.jsx';
import { api, getErrorMessage } from '../api/client.js';

// Отдельные страницы формы: /habits/new и /habits/:id/edit
export default function HabitFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [habit, setHabit] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;

    async function load() {
      try {
        const { data } = await api.get(`/habits/${id}`);
        if (!cancelled) setHabit(data.habit);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <FullPageLoader label="Загружаем привычку…" />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        emoji="🍃"
        title="Не удалось открыть привычку"
        description={error}
        action={
          <Button as={Link} to="/habits" variant="secondary">
            <ChevronLeftIcon className="h-4 w-4" /> К списку привычек
          </Button>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Link
        to={isEdit ? `/habits/${id}` : '/habits'}
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
      >
        <ChevronLeftIcon className="h-4 w-4" /> Назад
      </Link>

      <header>
        <h1 className="page-title">{isEdit ? 'Редактировать привычку' : 'Новая привычка'}</h1>
        <p className="mt-1 text-sm muted">
          {isEdit ? 'Измените название, частоту или цель' : 'Маленький шаг каждый день — большой результат'}
        </p>
      </header>

      <Card>
        <HabitForm
          habit={habit}
          onCancel={() => navigate(isEdit ? `/habits/${id}` : '/habits')}
          onSaved={() => navigate(isEdit ? `/habits/${id}` : '/habits')}
        />
      </Card>
    </div>
  );
}
