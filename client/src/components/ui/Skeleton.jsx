import { cn } from '../../utils/cn.js';

export default function Skeleton({ className }) {
  return <div className={cn('skeleton h-4 w-full', className)} aria-hidden="true" />;
}

export function SkeletonCard({ className }) {
  return (
    <div className={cn('card space-y-3 p-5', className)} role="status" aria-label="Загрузка">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-2 w-full" />
    </div>
  );
}

export function SkeletonMetrics() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="status" aria-label="Загрузка метрик">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="card space-y-3 p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-2 w-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonChart() {
  return (
    <div className="card space-y-4 p-5" role="status" aria-label="Загрузка графика">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  );
}
