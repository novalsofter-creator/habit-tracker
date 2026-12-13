import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import MobileNav from './MobileNav.jsx';

export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:pt-8 md:pb-12">
        <Outlet />
      </main>
      <MobileNav />
    </div>
  );
}
