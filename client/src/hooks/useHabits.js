import { useCallback, useEffect, useState } from 'react';
import { api, getErrorMessage } from '../api/client.js';

// Загрузка списка привычек. includeArchived управляет фильтром на сервере.
export function useHabits({ includeArchived = false } = {}) {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      setError(null);
      try {
        const { data } = await api.get('/habits', { params: { includeArchived } });
        setHabits(data.habits);
        return data.habits;
      } catch (err) {
        setError(getErrorMessage(err));
        return [];
      } finally {
        setLoading(false);
      }
    },
    [includeArchived],
  );

  useEffect(() => {
    load();
  }, [load]);

  return { habits, setHabits, loading, error, reload: load };
}
