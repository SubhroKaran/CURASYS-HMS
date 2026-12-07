import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Activity, LogOut, UserCircle, KeyRound } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const scrollToSection = (sectionId) => {
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <nav className="bg-white/95 backdrop-blur-md sticky top-0 z-50 border-b border-slate-100 px-6 lg:px-12 py-4 flex items-center justify-between">
      {/* Brand Logo */}
      <Link to="/" className="flex items-center gap-2.5">
        <div className="bg-sky-600 text-white p-2 rounded-xl shadow-sm">
          <Activity className="w-5 h-5" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-slate-800">
          CURA<span className="text-sky-600">SYS</span>
        </span>
      </Link>

      {/* Center Navigation Links (Public View) */}
      {!user && (
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-sky-600 transition">Home</Link>
          <button
            onClick={() => scrollToSection('departments')}
            className="hover:text-sky-600 transition cursor-pointer"
          >
            Departments
          </button>
          <button
            onClick={() => scrollToSection('services')}
            className="hover:text-sky-600 transition cursor-pointer"
          >
            Care Services
          </button>
          <button
            onClick={() => scrollToSection('contact')}
            className="hover:text-sky-600 transition cursor-pointer"
          >
            Contact Us
          </button>
        </div>
      )}

      {/* Right Actions */}
      {user ? (
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to={`/${user.role}`}
            className="text-sm font-semibold text-sky-600 hover:underline hidden sm:inline"
          >
            Dashboard
          </Link>

          <Link
            to="/change-password"
            className="flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-sky-600 transition"
          >
            <KeyRound className="w-4 h-4" />
            <span className="hidden md:inline">Change Password</span>
          </Link>

          <div className="flex items-center gap-2 text-sm text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full">
            <UserCircle className="w-4 h-4 text-sky-600" />
            <span className="font-medium hidden sm:inline">{user.name}</span>
            <span className="text-xs uppercase font-semibold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
              {user.role}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4 text-sm">
          <Link to="/login" className="text-slate-600 hover:text-sky-600 font-medium transition">
            Sign In
          </Link>
          <Link
            to="/register"
            className="bg-rose-100 hover:bg-rose-200 text-rose-900 font-semibold px-5 py-2.5 rounded-full transition"
          >
            Book Appointment
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
