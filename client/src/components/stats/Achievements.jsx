import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

// Бейджи достижений: открытые — цветные, закрытые — приглушённые с замком.
export default function Achievements({ data }) {
  if (!data) return null;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-sm">
        <p className="muted">
          Открыто <span className="font-bold text-slate-900 dark:text-white">{data.unlockedCount}</span> из{' '}
          {data.totalCount}
        </p>
        <p className="muted">Лучшая серия: {data.bestStreak}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {data.achievements.map((item, index) => (
          <motion.div
            key={item.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className={cn(
              'rounded-xl border p-3.5 text-center transition',
              item.unlocked
                ? 'border-amber-200 bg-gradient-to-b from-amber-50 to-white dark:border-amber-500/30 dark:from-amber-500/10 dark:to-slate-900'
                : 'border-slate-200 bg-slate-50 opacity-70 dark:border-slate-800 dark:bg-slate-900/60',
            )}
            title={item.description}
          >
            <div className={cn('text-2xl', !item.unlocked && 'grayscale')} aria-hidden="true">
              {item.unlocked ? item.icon : '🔒'}
            </div>
            <p className="mt-1.5 text-xs font-bold leading-tight">{item.title}</p>
            <p className="mt-0.5 text-[11px] leading-tight muted">{item.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
