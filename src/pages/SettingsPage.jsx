import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, Trash2, Sparkles, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import { getAuthStatus } from '../services/authService';
import {
  getUserSettings,
  updateUserSettings,
  clearUserWorkspaceData,
} from '../services/decisionService';
import { fetchAiStatus } from '../services/geminiService';

export function SettingsPage() {
  const authStatus = getAuthStatus();
  const [settings, setSettings] = useState(() => getUserSettings());
  const [aiStatus, setAiStatus] = useState({
    configured: false,
    model: 'gemini-3.8-flash',
    api: 'interactions',
    sdk: '@google/genai',
    reachable: false,
  });

  const [savedMsg, setSavedMsg] = useState('');
  const [clearedMsg, setClearedMsg] = useState('');

  useEffect(() => {
    let active = true;
    fetchAiStatus().then((status) => {
      if (active) setAiStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    const updated = updateUserSettings(settings);
    setSettings(updated);
    setSavedMsg('Preferences saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleClearWorkspaceData = () => {
    clearUserWorkspaceData();
    setSettings(getUserSettings());
    setClearedMsg('All decisions, scenarios, goals, and history for your account were cleared.');
    setTimeout(() => setClearedMsg(''), 3500);
  };

  return (
    <DashboardLayout
      title="Settings"
      subtitle="Configure workspace preferences and inspect backend AI and Supabase status."
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Backend Gemini AI Status */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[#687653]" />
              <h2 className="font-display text-lg font-bold text-[#292C27]">
                Gemini AI Backend Status
              </h2>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                aiStatus.configured
                  ? 'bg-[#687653]/12 text-[#566445]'
                  : 'bg-[#E9E4D8] text-[#77796F]'
              }`}
            >
              {aiStatus.configured ? 'Backend Key Configured' : 'API Key Missing on Server'}
            </span>
          </div>

          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#77796F]">Backend Reachable</span>
              <span className="font-semibold text-[#292C27]">
                {aiStatus.reachable ? 'Connected (/api/ai)' : 'Offline'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#77796F]">Active Model</span>
              <span className="font-semibold text-[#292C27]">{aiStatus.model}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#77796F]">Integration SDK</span>
              <span className="font-medium text-[#687653]">
                {aiStatus.sdk || '@google/genai'} ({aiStatus.api || 'interactions'})
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-[#77796F] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#687653] shrink-0 mt-0.5" />
            <span>
              For security, the Gemini API key is stored only on the backend server via{' '}
              <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">GEMINI_API_KEY</code>{' '}
              in <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">.env</code> and is never exposed to the browser.
            </span>
          </div>
        </section>

        {/* Workspace Preferences */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#292C27]">
            Workspace Preferences
          </h2>

          {savedMsg && (
            <div className="mt-4 p-3 rounded-xl bg-[#687653]/12 border border-[#A8B395] text-sm text-[#292C27] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#687653]" />
              <span>{savedMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="settings-horizon"
                className="block text-sm font-medium text-[#292C27] mb-1.5"
              >
                Preferred Default Time Horizon
              </label>
              <input
                id="settings-horizon"
                type="text"
                value={settings.defaultTimeHorizon}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, defaultTimeHorizon: e.target.value }))
                }
                placeholder="Enter preferred planning horizon..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F3EFE5]/50 border border-[#DDD7C9] text-sm text-[#292C27] focus:outline-none focus:border-[#687653]"
              />
            </div>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F3EFE5]/60 border border-[#DDD7C9] cursor-pointer">
              <div>
                <p className="text-sm font-medium text-[#292C27]">Weekly Progress Digest</p>
                <p className="text-xs text-[#77796F]">
                  Receive summary reminders once notification emails are enabled.
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.emailDigest}
                onChange={(e) =>
                  setSettings((prev) => ({ ...prev, emailDigest: e.target.checked }))
                }
                className="w-4 h-4 accent-[#687653] cursor-pointer"
              />
            </label>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="primary" size="md">
                Save Preferences
              </Button>
            </div>
          </form>
        </section>

        {/* Backend & Supabase Integration Status */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#687653]" />
            <h2 className="font-display text-lg font-bold text-[#292C27]">
              Supabase Integration Status
            </h2>
          </div>

          <div className="rounded-xl bg-[#F3EFE5] border border-[#DDD7C9] p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#77796F]">Supabase Connection</span>
              <span className="font-semibold text-[#292C27]">
                {authStatus.supabaseConfigured ? 'Connected' : 'Not Connected Yet'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#77796F]">Current Persistence</span>
              <span className="font-medium text-[#687653]">
                {authStatus.supabaseConfigured ? 'Supabase Postgres' : 'User-Scoped Local Storage'}
              </span>
            </div>
          </div>

          <p className="text-xs text-[#77796F] leading-relaxed">
            Provide <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">VITE_SUPABASE_URL</code>{' '}
            and <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">VITE_SUPABASE_ANON_KEY</code>{' '}
            in <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">.env</code> and apply{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#E9E4D8] text-[#292C27]">supabase/schema.sql</code>{' '}
            to persist decisions and AI-generated scenarios directly in Supabase.
          </p>
        </section>

        {/* Data Management */}
        <section className="bg-white border border-[#DDD7C9] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <h2 className="font-display text-lg font-bold text-[#292C27]">
            Workspace Data
          </h2>
          <p className="text-sm text-[#77796F]">
            Clear all decisions, scenarios, goals, and activity logs created by your account.
          </p>

          {clearedMsg && (
            <div className="p-3 rounded-xl bg-[#687653]/12 border border-[#A8B395] text-sm text-[#292C27]">
              {clearedMsg}
            </div>
          )}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleClearWorkspaceData}
            className="text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            Clear My Workspace Data
          </Button>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default SettingsPage;
