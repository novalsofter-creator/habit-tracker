import { useState } from 'react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import MetricCard from '../components/ui/MetricCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import { SkeletonChart, SkeletonMetrics } from '../components/ui/Skeleton.jsx';
import CompletionLineChart from '../components/stats/CompletionLineChart.jsx';
import WeekdayBarChart from '../components/stats/WeekdayBarChart.jsx';
import HabitDoughnutChart from '../components/stats/HabitDoughnutChart.jsx';
import Heatmap from '../components/stats/Heatmap.jsx';
import HabitProgressList from '../components/stats/HabitProgressList.jsx';
import Achievements from '../components/stats/Achievements.jsx';
import { useStatistics } from '../hooks/useStatistics.js';
import { downloadCsv } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { FlameIcon, TargetIcon, TrendingUpIcon, TrophyIcon, DownloadIcon } from '../components/ui/Icons.jsx';
import { cn } from '../utils/cn.js';

const RANGES = [
  { value: 7, label: '7 дней' },
  { value: 30, label: '30 дней' },
  { value: 90, label: '90 дней' },
];

export default function Statistics() {
  const {
    range,
    setRange,
    overview,
    chart,
    weekdays,
    heatmap,
    achievements,
    loading,
    chartLoading,
    error,
  } = useStatistics();
  const toast = useToast();
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      await downloadCsv();
      toast.success('CSV-файл скачан');
    } catch {
      toast.error('Не удалось скачать CSV');
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-56 skeleton" />
        <SkeletonMetrics />
        <SkeletonChart />
        <div className="grid gap-6 lg:grid-cols-2">
          <SkeletonChart />
          <SkeletonChart />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center">
        <p className="text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>
      </Card>
    );
  }

  if (!overview || overview.activeHabits === 0) {
    return (
      <div className="space-y-6">
        <h1 className="page-title">Статистика</h1>
        <EmptyState
          emoji="📊"
          title="Данных пока нет"
          description="Создайте привычку и отметьте её хотя бы раз — графики появятся автоматически."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Статистика</h1>
          <p className="mt-1 text-sm muted">Ваш прогресс за последние {range} дней и весь год</p>
        </div>
        <Button variant="secondary" onClick={handleExport} loading={exporting}>
          <DownloadIcon className="h-4 w-4" />
          Экспорт CSV
        </Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={FlameIcon} label="Текущая серия" value={`${overview.currentStreak} дн.`} accent="amber" hint={`Лучшая: ${overview.bestStreak} дн.`} />
        <MetricCard icon={TrophyIcon} label="Лучшая серия" value={`${overview.bestStreak} дн.`} accent="brand" hint="Рекорд за всё время" delay={0.05} />
        <MetricCard icon={TrendingUpIcon} label="Выполнение" value={`${overview.completionRate}%`} accent="emerald" hint="За последние 30 дней" delay={0.1} />
        <MetricCard icon={TargetIcon} label="Всего выполнений" value={overview.totalCompletions} accent="sky" hint={`Сегодня: ${overview.today.completed} из ${overview.today.scheduled}`} delay={0.15} />
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold">Процент выполнения по дням</h2>
            <p className="text-xs muted">Доля запланированных привычек, выполненных за день</p>
          </div>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Период графика">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRange(r.value)}
                aria-pressed={range === r.value}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-bold transition',
                  range === r.value ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500',
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
        {chartLoading ? (
          <div className="skeleton h-64 rounded-2xl sm:h-72" aria-label="Загрузка графика" />
        ) : (
          <CompletionLineChart points={chart?.points || []} />
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">По дням недели</h2>
          <p className="text-xs muted">Где ваши сильные и слабые дни (90 дней)</p>
          <div className="mt-4">
            <WeekdayBarChart weekdays={weekdays} />
          </div>
        </Card>

        <Card>
          <h2 className="font-bold">Распределение по привычкам</h2>
          <p className="text-xs muted">Доля каждой привычки в общем числе выполнений</p>
          <div className="mt-4">
            <HabitDoughnutChart habits={overview.habits} />
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="font-bold">Карта активности</h2>
        <p className="text-xs muted">Как GitHub contributions — год вашей дисциплины</p>
        <div className="mt-4">
          <Heatmap days={heatmap?.days || []} max={heatmap?.max || 0} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-bold">Прогресс по привычкам</h2>
          <p className="mb-4 text-xs muted">Процент выполнения за 30 дней и текущая серия</p>
          <HabitProgressList habits={overview.habits.filter((h) => !h.isArchived)} />
        </Card>

        <Card>
          <h2 className="font-bold">Достижения</h2>
          <p className="mb-4 text-xs muted">Открывайте бейджи, не сбавляя темп</p>
          <Achievements data={achievements} />
        </Card>
      </div>
    </div>
  );
}
