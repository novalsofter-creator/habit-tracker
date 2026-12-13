import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Habits from './pages/Habits.jsx';
import HabitDetail from './pages/HabitDetail.jsx';
import HabitFormPage from './pages/HabitFormPage.jsx';
import Statistics from './pages/Statistics.jsx';
import Settings from './pages/Settings.jsx';
import Admin from './pages/Admin.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Публичные страницы: приветствие, вход, регистрация */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Приватная часть приложения — общий каркас с навигацией */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Список привычек */}
          <Route path="/habits" element={<Habits />} />

          {/* Форма добавления и редактирования — отдельные страницы */}
          <Route path="/habits/new" element={<HabitFormPage />} />
          <Route path="/habits/:id/edit" element={<HabitFormPage />} />

          {/* Карточка одной записи */}
          <Route path="/habits/:id" element={<HabitDetail />} />

          <Route path="/statistics" element={<Statistics />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
