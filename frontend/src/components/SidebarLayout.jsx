import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckSquare,
  ClipboardPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Plus,
  Settings,
  Stethoscope,
  X,
} from 'lucide-react';
import Logo from './Logo';
import LogoutModal from './LogoutModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'Healthcare Tasks', icon: CheckSquare },
  { to: '/medications', label: 'Medication Management', icon: Pill },
  { to: '/appointments', label: 'Doctor Appointments', icon: Stethoscope },
  { to: '/checkups', label: 'Health Checkups', icon: ClipboardPlus },
  { to: '/wellness', label: 'Wellness Tracker', icon: Activity },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

const PAGE_TITLES = {
  '/dashboard': 'Healthcare Command Dashboard',
  '/tasks': 'Healthcare Tasks',
  '/medications': 'Medication Management',
  '/appointments': 'Doctor Appointments',
  '/checkups': 'Health Checkups',
  '/wellness': 'Wellness Tracker',
  '/calendar': 'Care Calendar',
  '/analytics': 'Health & Task Analytics',
  '/settings': 'Profile & Settings',
};

export default function SidebarLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const theme = user?.themeSettings || {};
  const modeClass =
    theme.mode === 'burgundy' || theme.mode === 'deep-space'
      ? 'theme-burgundy'
      : theme.mode === 'obsidian'
        ? 'theme-obsidian'
        : '';
  const glowClass = theme.accentGlow === false ? 'no-glow' : '';
  const animClass = theme.animations === false ? 'no-animations' : '';
  const compactClass = theme.compactMode ? 'text-[13px]' : '';

  const currentTitle = PAGE_TITLES[location.pathname] || 'MediTask';

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    showToast('You have been logged out safely.', 'info');
    navigate('/login', { replace: true });
  };

  const initials = (user?.fullName || 'MT')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5 overflow-y-auto">
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-[#8B1221]/30">
          <Logo />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-neutral-400 hover:text-white hover:bg-white/10"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-5 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#8B1221]/85 to-[#24060B] text-white border border-[#E6495E]/55 shadow-crimson-sm'
                    : 'text-neutral-300 hover:text-white hover:bg-[#8B1221]/20 border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 text-[#E6495E]" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 pt-4 mt-4 border-t border-[#8B1221]/30">
        <div className="glass-card rounded-xl p-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#B81D31] to-[#24060B] border border-white/15 text-xs font-extrabold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
            <p className="truncate text-xs text-neutral-400">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setLogoutModalOpen(true);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#8B1221]/60 bg-[#24060B]/80 px-4 py-2.5 text-sm font-semibold text-rose-100 hover:bg-[#8B1221]/45 hover:border-[#E6495E] hover:shadow-crimson-sm transition-all"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen mt-app-bg ${modeClass} ${glowClass} ${animClass} ${compactClass}`}>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 lg:block border-r border-[#8B1221]/35 bg-[#0B080A]/85 backdrop-blur-xl">
        {SidebarContent}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-[#0B080A]/95 border-r border-[#8B1221]/45 backdrop-blur-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="lg:pl-72 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 border-b border-[#8B1221]/30 bg-[#0B080A]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-xl border border-[#8B1221]/60 bg-[#24060B]/60 p-2 text-neutral-200 hover:border-[#E6495E] hover:text-white transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {currentTitle}
                </h1>
                <p className="hidden sm:block text-xs text-neutral-400">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/tasks?new=1')}
                className="crimson-btn rounded-xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>New Care Task</span>
              </button>
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                className="hidden sm:inline-flex crimson-outline-btn rounded-xl px-3 py-2 text-xs font-semibold items-center gap-1.5"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <LogoutModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
