import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import NavHeader from '../components/NavHeader';
import { useAuthStore } from '../store/authStore';

export default function SettingsPage() {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const [profile, setProfile] = useState<any>(null);
  const [displayName, setDisplayName] = useState('');
  const [nativeLanguage, setNativeLanguage] = useState('Spanish');
  const [goal, setGoal] = useState('daily_life');
  const [level, setLevel] = useState<'A1' | 'A2'>('A1');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    apiFetch('/users/me')
      .then((data) => {
        setProfile(data);
        setDisplayName(data.display_name || '');
        setNativeLanguage(data.native_language || 'Spanish');
        setGoal(data.goal || 'daily_life');
        setLevel(data.level || 'A1');
      })
      .catch((err: any) => setErrorMsg(err?.message || 'Failed to load settings.'));
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const updated = await apiFetch('/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: displayName,
          native_language: nativeLanguage,
          goal,
          level,
        }),
      });
      setProfile(updated);
      setStatusMsg('Profile saved.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not save profile.');
    }
  };

  const handleToggleNative = async (checked: boolean) => {
    setErrorMsg('');
    try {
      const updated = await apiFetch('/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ explain_in_native: checked }),
      });
      setProfile(updated);
      setStatusMsg('Settings saved.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not update setting.');
    }
  };

  const handleDeleteTranscripts = async () => {
    if (!window.confirm('Delete all transcripts, reports, and progress history?')) return;
    setErrorMsg('');
    try {
      await apiFetch('/users/me/transcripts', { method: 'DELETE' });
      setStatusMsg('All transcripts and reports have been deleted.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not delete transcripts.');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Permanently delete your account and all data?')) return;
    setErrorMsg('');
    try {
      await apiFetch('/users/me', { method: 'DELETE' });
      logout();
      navigate('/');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not delete account.');
    }
  };

  if (errorMsg && !profile) {
    return (
      <main className="max-w-xl mx-auto p-4 sm:p-6 space-y-4">
        <NavHeader />
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl">{errorMsg}</div>
      </main>
    );
  }

  if (!profile) return <div className="p-6">Loading settings...</div>;

  return (
    <main className="max-w-xl mx-auto p-4 sm:p-6 space-y-6">
      <NavHeader />
      <h1 className="text-3xl font-bold">Settings & Privacy</h1>

      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-bold">Profile</h2>
        <div>
          <label htmlFor="settings-name" className="block text-sm font-semibold mb-1">Display Name</label>
          <input
            id="settings-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <div>
          <label htmlFor="settings-lang" className="block text-sm font-semibold mb-1">Native Language</label>
          <select
            id="settings-lang"
            value={nativeLanguage}
            onChange={(e) => setNativeLanguage(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          >
            <option value="Spanish">Spanish</option>
            <option value="Portuguese">Portuguese</option>
            <option value="Arabic">Arabic</option>
            <option value="French">French</option>
            <option value="Mandarin">Mandarin</option>
            <option value="Japanese">Japanese</option>
            <option value="Malay">Malay</option>
            <option value="English">English</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="settings-goal" className="block text-sm font-semibold mb-1">Main Goal</label>
            <select
              id="settings-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-3"
            >
              <option value="daily_life">Daily Life</option>
              <option value="travel">Travel</option>
              <option value="work">Workplace</option>
              <option value="study">Study</option>
            </select>
          </div>
          <div>
            <label htmlFor="settings-level" className="block text-sm font-semibold mb-1">English Level</label>
            <select
              id="settings-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as 'A1' | 'A2')}
              className="w-full border border-slate-300 rounded-xl p-3"
            >
              <option value="A1">A1 (Absolute Beginner)</option>
              <option value="A2">A2 (Beginner)</option>
            </select>
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700">
          Save Profile
        </button>
      </form>

      <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-bold">Learning Preferences</h2>
        <label className="flex items-center justify-between gap-4">
          <span>Explain grammar corrections in {profile.native_language}</span>
          <input
            type="checkbox"
            checked={profile.explain_in_native}
            onChange={(e) => handleToggleNative(e.target.checked)}
            className="w-5 h-5"
          />
        </label>
      </section>

      <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
        <h2 className="text-xl font-bold">Privacy & Data Control</h2>
        <p className="text-sm text-slate-600">
          Lingo2U processes your voice recordings in memory to create transcripts and never stores raw audio files by default. Transcripts and session reports are stored until you delete them.
        </p>
        <div className="pt-2 flex flex-col gap-3">
          <button
            onClick={handleDeleteTranscripts}
            className="w-full py-3 rounded-xl border border-rose-300 text-rose-700 font-semibold hover:bg-rose-50"
          >
            Delete All Transcripts & Reports
          </button>
          <button
            onClick={handleDeleteAccount}
            className="w-full py-3 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700"
          >
            Delete Account & All Data
          </button>
        </div>
      </section>
    </main>
  );
}
