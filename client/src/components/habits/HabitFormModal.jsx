import Modal from '../ui/Modal.jsx';
import HabitForm from './HabitForm.jsx';

// Модальная обёртка над формой: используется на странице «Привычки».
export default function HabitFormModal({ open, onClose, habit = null, onSaved }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={habit ? 'Редактировать привычку' : 'Новая привычка'}
      description={habit ? 'Измените параметры и сохраните' : 'Маленький шаг каждый день — большой результат'}
    >
      <HabitForm
        habit={habit}
        onCancel={onClose}
        onSaved={() => {
          onSaved?.();
          onClose();
        }}
      />
    </Modal>
  );
}
