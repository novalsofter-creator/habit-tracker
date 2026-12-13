import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="text-6xl" aria-hidden="true">🧭</div>
      <h1 className="mt-4 text-3xl font-extrabold">404 — страница не найдена</h1>
      <p className="mt-2 max-w-sm text-sm muted">
        Возможно, ссылка устарела или в адресе опечатка.
      </p>
      <Button as={Link} to="/dashboard" className="mt-6">
        На главную
      </Button>
    </div>
  );
}
