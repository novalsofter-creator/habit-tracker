import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { api, getErrorMessage } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { WEEKDAYS_SHORT_LIST } from '../../utils/date.js';
import { cn } from '../../utils/cn.js';

const EMOJIS = ['💧', '🏃', '📚', '🧘', '🥗', '😴', '💪', '🎯', '✍️', '🎸', '🌅', '🧹', '💊', '🦷', '💰', '🌿', '🚭', '🧠'];
const COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#64748b'];

const EMPTY_FORM = {
  title: '',
  description: '',
  emoji: '💧',
  color: '#6366f1',
  frequency: 'DAILY',
  targetDays: [1, 2, 3, 4, 5],
  goal: '',
};

// Модальная форма создания/редактирования привычки.
export default function HabitFormModal({ open, onClose, habit = null, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // При открытии заполняем форму данными привычки или сбрасываем
  useEffect(() => {
    if (!open) return;
    setError('');
    if (habit) {
      setForm({
        title: habit.title,
        description: habit.description || '',
        emoji: habit.emoji,
        color: habit.color,
        frequency: habit.frequency,
        targetDays: String(habit.targetDays || '1,2,3,4,5')
          .split(',')
          .filter(Boolean)
          .map(Number),
        goal: habit.goal ?? '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [open, habit]);

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  function toggleDay(day) {
    setForm((prev) => {
      const has = prev.targetDays.includes(day);
      const next = has ? prev.targetDays.filter((d) => d !== day) : [...prev.targetDays, day].sort();
      return { ...prev, targetDays: next };
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.title.trim().length < 2) {
      setError('Название должно быть не короче 2 символов');
      return;
    }
    if (form.frequency === 'CUSTOM' && form.targetDays.length === 0) {
      setError('Выберите хотя бы один день недели');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      emoji: form.emoji,
      color: form.color,
      frequency: form.frequency,
      targetDays: form.frequency === 'CUSTOM' ? form.targetDays.join(',') : null,
      goal: form.goal === '' ? null : Number(form.goal),
    };

    setSaving(true);
    try {
      if (habit) {
        await api.put(`/habits/${habit.id}`, payload);
        toast.success('Привычка обновлена');
      } else {
        await api.post('/habits', payload);
        toast.success('Привычка создана 🎉');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={habit ? 'Редактировать привычку' : 'Новая привычка'}
      description={habit ? 'Измените параметры и сохраните' : 'Маленький шаг каждый день — большой результат'}
    >
      <form id="habit-form" onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="habit-title" className="label">
            Название
          </label>
          <input
            id="habit-title"
            className="input"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="Например, пить 8 стаканов воды"
            maxLength={60}
            required
          />
        </div>

        <div>
          <label htmlFor="habit-description" className="label">
            Описание <span className="font-normal muted">(необязательно)</span>
          </label>
          <textarea
            id="habit-description"
            className="input min-h-[72px] resize-y"
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Зачем вам эта привычка?"
            maxLength={280}
          />
        </div>

        <fieldset>
          <legend className="label">Иконка</legend>
          <div className="grid grid-cols-9 gap-1.5" role="group" aria-label="Выбор эмодзи">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setField('emoji', emoji)}
                aria-pressed={form.emoji === emoji}
                aria-label={`Иконка ${emoji}`}
                className={cn(
                  'flex h-9 items-center justify-center rounded-lg text-lg transition',
                  form.emoji === emoji
                    ? 'bg-brand-100 ring-2 ring-brand-500 dark:bg-brand-600/25'
                    : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700',
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Цвет</legend>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Выбор цвета">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setField('color', color)}
                aria-label={`Цвет ${color}`}
                aria-pressed={form.color === color}
                className={cn(
                  'h-8 w-8 rounded-full transition',
                  form.color === color ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-offset-slate-900 dark:ring-white' : 'hover:scale-110',
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Частота</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'DAILY', label: 'Каждый день' },
              { value: 'CUSTOM', label: 'Выбранные дни' },
            ].map((option) => (
              <label
                key={option.value}
                className={cn(
                  'cursor-pointer rounded-xl border px-3 py-2.5 text-center text-sm font-semibold transition',
                  form.frequency === option.value
                    ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-300'
                    : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800',
                )}
              >
                <input
                  type="radio"
                  name="frequency"
                  value={option.value}
                  checked={form.frequency === option.value}
                  onChange={() => setField('frequency', option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>

          {form.frequency === 'CUSTOM' && (
            <div className="mt-3 flex gap-1.5" role="group" aria-label="Дни недели">
              {WEEKDAYS_SHORT_LIST.map((label, index) => {
                const day = index + 1;
                const active = form.targetDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    aria-pressed={active}
                    className={cn(
                      'h-9 flex-1 rounded-lg text-xs font-bold transition',
                      active
                        ? 'bg-brand-600 text-white'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700',
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>

        <div>
          <label htmlFor="habit-goal" className="label">
            Цель на день <span className="font-normal muted">(необязательно)</span>
          </label>
          <input
            id="habit-goal"
            type="number"
            min="1"
            max="100"
            className="input"
            value={form.goal}
            onChange={(e) => setField('goal', e.target.value)}
            placeholder="Например, 8 стаканов"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Отмена
          </Button>
          <Button type="submit" loading={saving}>
            {habit ? 'Сохранить' : 'Создать привычку'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
