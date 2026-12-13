import { Bar } from 'react-chartjs-2';
import { axisColors } from './chartSetup.js';
import { useTheme } from '../../context/ThemeContext.jsx';

// Столбчатая диаграмма: выполнение по дням недели.
export default function WeekdayBarChart({ weekdays = [] }) {
  const { isDark } = useTheme();
  const colors = axisColors(isDark);

  const data = {
    labels: weekdays.map((d) => d.label),
    datasets: [
      {
        label: 'Выполнено, %',
        data: weekdays.map((d) => d.rate),
        backgroundColor: weekdays.map((d) =>
          d.rate >= 80 ? '#10b981' : d.rate >= 50 ? '#6366f1' : '#f59e0b',
        ),
        borderRadius: 8,
        maxBarThickness: 34,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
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
          label: (item) => {
            const d = weekdays[item.dataIndex];
            return `${d.rate}% (${d.completed} из ${d.scheduled})`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: colors.tick }, border: { display: false } },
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
    <div className="h-64">
      <Bar data={data} options={options} aria-label="Выполнение по дням недели" role="img" />
    </div>
  );
}
