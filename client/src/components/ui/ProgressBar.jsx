import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

// Прогресс-бар с анимацией заполнения. color — hex конкретной привычки.
export default function ProgressBar({ value = 0, color = '#6366f1', className, height = 'h-2' }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800', height, className)}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${safe}%` }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
    </div>
  );
}
