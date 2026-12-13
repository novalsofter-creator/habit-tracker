import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

// Карточка метрики: иконка, подпись, значение и optional подсказка.
export default function MetricCard({ icon: Icon, label, value, hint, accent = 'brand', delay = 0 }) {
  const accents = {
    brand: 'bg-brand-50 text-brand-600 dark:bg-brand-600/15 dark:text-brand-300',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25 }}
      className="card p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium muted">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
        </div>
        {Icon && (
          <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', accents[accent])}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-xs muted">{hint}</p>}
    </motion.div>
  );
}
