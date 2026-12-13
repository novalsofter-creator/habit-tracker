import { cn } from '../../utils/cn.js';

export default function Spinner({ className = 'h-6 w-6' }) {
  return (
    <span
      className={cn('inline-block animate-spin rounded-full border-2 border-brand-500 border-r-transparent', className)}
      role="status"
      aria-label="Загрузка"
    />
  );
}

export function FullPageLoader({ label = 'Загружаем данные…' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <Spinner className="h-8 w-8" />
      <p className="text-sm muted">{label}</p>
    </div>
  );
}
