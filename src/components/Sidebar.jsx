import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  GitFork,
  History,
  Sparkles,
  TrendingUp,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import Logo from './Logo';

export const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, matchPrefix: '/dashboard' },
  { to: '/decisions/new', label: 'New Decision', icon: PlusCircle, matchPrefix: '/decisions/new' },
  { to: '/scenarios', label: 'My Scenarios', icon: GitFork, matchPrefix: '/scenarios' },
  { to: '/assistant', label: 'AI Assistant', icon: Sparkles, matchPrefix: '/assistant' },
  { to: '/history', label: 'Decision History', icon: History, matchPrefix: '/history' },
  { to: '/progress', label: 'Progress Tracking', icon: TrendingUp, matchPrefix: '/progress' },
  { to: '/profile', label: 'Profile', icon: User, matchPrefix: '/profile' },
  { to: '/settings', label: 'Settings', icon: Settings, matchPrefix: '/settings' },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  user,
  onLogout,
}) {
  const location = useLocation();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const navContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#292C27] text-[#F3EFE5] select-none">
      {/* Header */}
      <div
        className={`h-16 px-4 flex items-center border-b border-white/10 ${
          collapsed && !isMobile ? 'justify-center' : 'justify-between'
        }`}
      >
        {(!collapsed || isMobile) && (
          <NavLink to="/dashboard" onClick={isMobile ? onCloseMobile : undefined}>
            <Logo variant="light" size="sm" />
          </NavLink>
        )}

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation drawer"
            className="p-2 rounded-xl text-[#A8B395] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-lg text-[#A8B395] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto"
        aria-label="Sidebar Navigation"
      >
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon, matchPrefix }) => {
          const isRouteActive =
            location.pathname === to ||
            (matchPrefix === '/scenarios' &&
              (location.pathname.startsWith('/scenarios') ||
                location.pathname.startsWith('/comparison')));

          return (
            <NavLink
              key={to}
              to={to}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isRouteActive
                  ? 'bg-[#687653] text-white shadow-xs'
                  : 'text-[#E9E4D8]/80 hover:text-white hover:bg-white/8'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <Icon className="w-4.5 h-4.5 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer: User Profile & Logout */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <NavLink
          to="/profile"
          onClick={isMobile ? onCloseMobile : undefined}
          title={collapsed && !isMobile ? user?.fullName || 'Profile' : undefined}
          className={`w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/8 transition-colors text-left ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-[#687653] text-white font-semibold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#F3EFE5] truncate">
                {user?.fullName || 'Account'}
              </p>
              <p className="text-xs text-[#A8B395] truncate">
                {user?.email || ''}
              </p>
            </div>
          )}
        </NavLink>

        <button
          type="button"
          onClick={onLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#E9E4D8]/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ${
            collapsed && !isMobile ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="w-4.5 h-4.5 shrink-0 text-[#A8B395]" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div
          className={`fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 ${
            collapsed ? 'w-20' : 'w-64'
          }`}
        >
          {navContent(false)}
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#292C27]/55 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;
