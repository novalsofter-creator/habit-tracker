// Однократная регистрация нужных модулей Chart.js (tree-shaking).
import { Chart } from 'chart.js';

// Filler нужен для заливки под линейным графиком, ArcElement — для кольцевой диаграммы
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';

Chart.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
Chart.defaults.font.size = 12;

/** Общие цвета осей для светлой и тёмной темы. */
export function axisColors(isDark) {
  return {
    grid: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(100, 116, 139, 0.12)',
    tick: isDark ? '#94a3b8' : '#64748b',
    tooltipBg: isDark ? '#0f172a' : '#ffffff',
    tooltipText: isDark ? '#e2e8f0' : '#0f172a',
    tooltipBorder: isDark ? 'rgba(148,163,184,0.2)' : 'rgba(100,116,139,0.2)',
  };
}
