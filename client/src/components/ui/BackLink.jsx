import { Link } from 'react-router-dom';
import { ChevronLeftIcon } from './Icons.jsx';

// Ссылка «назад» с одинаковым видом на всех страницах.
export default function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
    >
      <ChevronLeftIcon className="h-4 w-4" /> {children}
    </Link>
  );
}
