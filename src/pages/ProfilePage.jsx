import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertCircle, LogOut, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import {
  getAuthStatus,
  getCurrentUser,
  logout,
  updateUserProfile,
} from '../services/authService';

export function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getCurrentUser());
  const authStatus = getAuthStatus();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [focusArea, setFocusArea] = useState(user?.focusArea || '');
  const [bio, setBio] = useState(user?.bio || '');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile({
        fullName,
        focusArea,
        bio,
      });
      setUser(updated);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <DashboardLayout
      title="User Profile"
      subtitle="Manage your personal account details."
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Account Overview */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#292C27] text-[#F3EFE5] font-display font-bold text-lg flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#292C27]">
                {user?.fullName || 'Account'}
              </h2>
              <p className="text-sm text-[#77796F]">{user?.email}</p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#687653]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {authStatus.providerLabel}
              </p>
            </div>
          </div>

          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </section>

        {/* Edit Profile Form */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#292C27]">
            Account Information
          </h3>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-4 p-3.5 rounded-xl bg-[#687653]/12 border border-[#A8B395] text-[#292C27] text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-[#292C27] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-[#292C27] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-2.5 rounded-xl bg-[#E9E4D8]/60 border border-[#DDD7C9] text-sm text-[#77796F] cursor-not-allowed"
              />
            </div>

            <div>
              <label
                htmlFor="profile-focus"
                className="block text-sm font-medium text-[#292C27] mb-1.5"
              >
                Primary Focus Area
              </label>
              <input
                id="profile-focus"
                type="text"
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                placeholder="Enter your focus area..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-[#292C27] mb-1.5"
              >
                Personal Note / Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Add a short note about your goals..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" size="md" loading={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default ProfilePage;
