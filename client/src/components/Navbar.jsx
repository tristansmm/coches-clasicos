import { NavLink, useNavigate } from 'react-router-dom';
import { Car, LayoutDashboard, Wrench, CalendarDays, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.jsx';

const linkClass = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
    isActive ? 'bg-gold/10 text-gold' : 'text-gray-300 hover:text-gold'
  }`;

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <nav className="bg-charcoal2 border-b border-white/10 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="font-serif text-xl text-gold flex items-center gap-2">
          <Car size={22} /> Garaje Clásico
        </div>
        <div className="flex items-center gap-1">
          <NavLink to="/" className={linkClass} end>
            <LayoutDashboard size={18} /> <span className="hidden sm:inline">Dashboard</span>
          </NavLink>
          <NavLink to="/catalogo" className={linkClass}>
            <Car size={18} /> <span className="hidden sm:inline">Catálogo</span>
          </NavLink>
          <NavLink to="/eventos" className={linkClass}>
            <CalendarDays size={18} /> <span className="hidden sm:inline">Eventos</span>
          </NavLink>
          {isAdmin && (
            <NavLink to="/ajustes" className={linkClass}>
              <Settings size={18} /> <span className="hidden sm:inline">Ajustes</span>
            </NavLink>
          )}
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="flex items-center gap-1 text-sm text-gray-400 hover:text-burgundy"
        >
          <LogOut size={16} /> Salir
        </button>
      </div>
    </nav>
  );
}
