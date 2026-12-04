import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';
import { getCurrentUser, logout } from '../services/authService';

export function DashboardLayout({ title, subtitle, action, children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const user = getCurrentUser();

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F3EFE5] text-[#292C27] flex">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#F3EFE5]/92 backdrop-blur-md border-b border-[#DDD7C9] px-4 sm:px-6 lg:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation drawer"
                className="lg:hidden p-2 rounded-xl bg-white border border-[#DDD7C9] text-[#292C27] hover:bg-[#E9E4D8] transition-colors cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold text-[#292C27] truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-[#77796F] truncate">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {action || (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/decisions/new')}
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden sm:inline">New Decision</span>
                </Button>
              )}

              <Link
                to="/profile"
                title="User Profile"
                aria-label="User Profile"
                className="w-9 h-9 rounded-xl bg-[#292C27] text-[#F3EFE5] text-xs font-bold flex items-center justify-center hover:bg-[#383c35] transition-colors shrink-0"
              >
                {initials}
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
