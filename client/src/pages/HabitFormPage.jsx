import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import BackLink from '../components/ui/BackLink.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { FullPageLoader } from '../components/ui/Spinner.jsx';
import HabitForm from '../components/habits/HabitForm.jsx';
import { api, getErrorMessage } from '../api/client.js';

// Отдельные страницы формы: /habits/new и /habits/:id/edit
export default function HabitFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [habit, setHabit] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;

    api
      .get(`/habits/${id}`)
      .then(({ data }) => {
        if (!cancelled) setHabit(data.habit);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const loading = isEdit && !habit && !error;
  const backTo = isEdit ? `/habits/${id}` : '/habits';
  const goBack = () => navigate(backTo);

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
            К списку привычек
          </Button>
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <BackLink to={backTo}>Назад</BackLink>

      <header>
        <h1 className="page-title">{isEdit ? 'Редактировать привычку' : 'Новая привычка'}</h1>
        <p className="mt-1 text-sm muted">
          {isEdit ? 'Измените название, частоту или цель' : 'Маленький шаг каждый день — большой результат'}
        </p>
      </header>

      <Card>
        <HabitForm habit={habit} onCancel={goBack} onSaved={goBack} />
      </Card>
    </div>
  );
}
