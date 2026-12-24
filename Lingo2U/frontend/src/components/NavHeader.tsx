import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/scenarios', label: 'Scenarios' },
  { to: '/history', label: 'History' },
  { to: '/progress', label: 'Progress' },
  { to: '/settings', label: 'Settings' },
];

export default function NavHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link to="/dashboard" className="text-2xl sm:text-3xl font-bold text-slate-900">
        Lingo2U
      </Link>
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm sm:text-base font-medium">
        {NAV_LINKS.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={active ? 'text-blue-700 font-bold underline underline-offset-4' : 'text-blue-600 hover:underline'}
            >
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLogout}
          className="text-slate-600 hover:text-rose-700 font-semibold"
        >
          Log Out
        </button>
      </nav>
    </header>
  );
}
