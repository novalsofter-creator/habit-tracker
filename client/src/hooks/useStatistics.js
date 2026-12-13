import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client.js';

// Загружает все данные страницы статистики параллельно.
// При смене периода заново запрашивается только линейный график.
export function useStatistics() {
  const [range, setRange] = useState(30);
  const [overview, setOverview] = useState(null);
  const [chart, setChart] = useState(null);
  const [weekdays, setWeekdays] = useState([]);
  const [heatmap, setHeatmap] = useState(null);
  const [achievements, setAchievements] = useState(null);

  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overviewRes, chartRes, weekdaysRes, heatmapRes, achievementsRes] = await Promise.all([
        api.get('/stats/overview'),
        api.get('/stats/chart', { params: { range: 30 } }),
        api.get('/stats/weekdays'),
        api.get('/stats/heatmap'),
        api.get('/stats/achievements'),
      ]);
      setOverview(overviewRes.data);
      setChart(chartRes.data);
      setWeekdays(weekdaysRes.data.weekdays);
      setHeatmap(heatmapRes.data);
      setAchievements(achievementsRes.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Смена периода: обновляем только график процента выполнения
  useEffect(() => {
    let cancelled = false;
    if (loading) return undefined;

    async function loadChart() {
      setChartLoading(true);
      try {
        const { data } = await api.get('/stats/chart', { params: { range } });
        if (!cancelled) setChart(data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setChartLoading(false);
      }
    }

    loadChart();
    return () => {
      cancelled = true;
    };
  }, [range]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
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
    reload: loadAll,
  };
}
