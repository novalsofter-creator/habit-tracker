import { Doughnut } from 'react-chartjs-2';
import { useTheme } from '../../context/ThemeContext.jsx';
import EmptyState from '../ui/EmptyState.jsx';

// Кольцевая диаграмма: распределение выполнений по привычкам.
export default function HabitDoughnutChart({ habits = [] }) {
  const { isDark } = useTheme();
  const withData = habits.filter((h) => h.totalCompleted > 0);

  if (withData.length === 0) {
    return (
      <EmptyState
        emoji="🍩"
        title="Пока нечего делить"
        description="Отметьте привычки несколько раз — здесь появится распределение."
        className="py-10"
      />
    );
  }

  const data = {
    labels: withData.map((h) => `${h.emoji} ${h.title}`),
    datasets: [
      {
        data: withData.map((h) => h.totalCompleted),
        backgroundColor: withData.map((h) => h.color),
        borderColor: isDark ? '#0f172a' : '#ffffff',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: isDark ? '#cbd5e1' : '#475569',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 14,
          boxWidth: 8,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#e2e8f0' : '#0f172a',
        bodyColor: isDark ? '#e2e8f0' : '#0f172a',
        borderColor: isDark ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.2)',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: (item) => ` ${item.parsed} выполнений`,
        },
      },
    },
  };

  return (
    <div className="h-64">
      <Doughnut data={data} options={options} aria-label="Распределение выполнений по привычкам" role="img" />
    </div>
  );
}
