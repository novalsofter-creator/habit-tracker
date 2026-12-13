// Всплывающие уведомления (toast). Храним очередь и рисуем её поверх страницы.
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircleIcon, InfoIcon, XCircleIcon } from '../components/ui/Icons.jsx';

const ToastContext = createContext(null);

const VARIANTS = {
  success: {
    icon: CheckCircleIcon,
    classes: 'border-emerald-200 bg-white text-emerald-900 dark:border-emerald-900/60 dark:bg-slate-900 dark:text-emerald-300',
    iconClass: 'text-emerald-500',
  },
  error: {
    icon: XCircleIcon,
    classes: 'border-rose-200 bg-white text-rose-900 dark:border-rose-900/60 dark:bg-slate-900 dark:text-rose-300',
    iconClass: 'text-rose-500',
  },
  info: {
    icon: InfoIcon,
    classes: 'border-brand-200 bg-white text-brand-900 dark:border-brand-900/60 dark:bg-slate-900 dark:text-brand-200',
    iconClass: 'text-brand-500',
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const remove = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, duration = 3500) => {
      idRef.current += 1;
      const id = idRef.current;
      setToasts((list) => [...list.slice(-3), { id, type, message }]);
      window.setTimeout(() => remove(id), duration);
      return id;
    },
    [remove],
  );

  const toast = useMemo(
    () => ({
      success: (m) => push('success', m),
      error: (m) => push('error', m),
      info: (m) => push('info', m),
      remove,
    }),
    [push, remove],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* aria-live — скринридер объявляет новые уведомления */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const variant = VARIANTS[t.type] || VARIANTS.info;
            const Icon = variant.icon;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-soft ${variant.classes}`}
                role={t.type === 'error' ? 'alert' : 'status'}
              >
                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${variant.iconClass}`} />
                <p className="flex-1 leading-snug">{t.message}</p>
                <button
                  type="button"
                  onClick={() => remove(t.id)}
                  className="rounded-md p-1 opacity-60 transition hover:opacity-100"
                  aria-label="Закрыть уведомление"
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
                  </svg>
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast должен использоваться внутри ToastProvider');
  return ctx;
}
