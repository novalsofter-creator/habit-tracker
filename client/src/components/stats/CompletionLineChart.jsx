import { Line } from 'react-chartjs-2';
import { axisColors } from './chartSetup.js';
import { useTheme } from '../../context/ThemeContext.jsx';

// Линейный график: процент выполнения привычек по дням.
export default function CompletionLineChart({ points = [] }) {
  const { isDark } = useTheme();
  const colors = axisColors(isDark);

  const data = {
    labels: points.map((p) => p.label),
    datasets: [
      {
        label: 'Выполнено, %',
        data: points.map((p) => p.rate),
        borderColor: '#6366f1',
        borderWidth: 2.5,
        tension: 0.35,
        // Точки на длинных периодах только при наведении — меньше визуального шума
        pointRadius: points.length > 30 ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#6366f1',
        pointBorderColor: isDark ? '#0f172a' : '#ffffff',
        pointBorderWidth: 2,
        fill: true,
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return 'rgba(99, 102, 241, 0.15)';
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
          gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');
          return gradient;
        },
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.tooltipBg,
        titleColor: colors.tooltipText,
        bodyColor: colors.tooltipText,
        borderColor: colors.tooltipBorder,
        borderWidth: 1,
        padding: 10,
        displayColors: false,
        callbacks: {
          // Показываем не только процент, но и абсолютные числа
          label: (item) => {
            const point = points[item.dataIndex];
            return `${point.rate}% (${point.completed} из ${point.scheduled})`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: colors.tick,
          maxTicksLimit: points.length > 30 ? 10 : 14,
          maxRotation: 0,
        },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 100,
        grid: { color: colors.grid },
        border: { display: false },
        ticks: { color: colors.tick, stepSize: 25, callback: (v) => `${v}%` },
      },
    },
  };

  return (
    <div className="h-64 sm:h-72">
      <Line data={data} options={options} aria-label="График процента выполнения по дням" role="img" />
    </div>
  );
}
