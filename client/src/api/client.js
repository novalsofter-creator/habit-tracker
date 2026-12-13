// Единый HTTP-клиент для всех запросов к API.
import axios from 'axios';

const TOKEN_KEY = 'ht_token';

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({
  // В dev работает прокси Vite (/api → :4000), в продакшене можно задать VITE_API_URL
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

// Подставляем токен в каждый запрос
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Если сервер ответил 401 — сессия истекла, выкидываем токен.
// Событие слушает AuthContext.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isAuthRequest = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    if (status === 401 && !isAuthRequest) {
      tokenStore.clear();
      window.dispatchEvent(new CustomEvent('ht:unauthorized'));
    }
    return Promise.reject(error);
  },
);

/** Достаёт человекочитаемое сообщение об ошибке из ответа сервера. */
export function getErrorMessage(error) {
  const data = error?.response?.data;
  if (data?.error?.details?.length) {
    return data.error.details.map((d) => d.message).join('. ');
  }
  return data?.error?.message || error?.message || 'Что-то пошло не так';
}

/** Скачивание CSV: файл приходит как blob. */
export async function downloadCsv() {
  const response = await api.get('/stats/export', { responseType: 'blob' });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `habit-tracker-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
