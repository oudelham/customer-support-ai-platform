import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import NavHeader from '../components/NavHeader';

export default function ProgressPage() {
  const [progress, setProgress] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/progress')
      .then(setProgress)
      .catch((err: any) => setError(err?.message || 'Failed to load progress.'));
  }, []);

  if (error) {
    return (
      <main className="max-w-2xl mx-auto p-4 sm:p-6 space-y-4">
        <NavHeader />
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl">{error}</div>
      </main>
    );
  }

  if (!progress) return <div className="p-6">Loading progress...</div>;

  return (
    <main className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
      <NavHeader />
      <h1 className="text-3xl font-bold">Your Learning Progress</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <div className="text-slate-500">Sessions Completed</div>
          <div className="text-4xl font-bold mt-2">{progress.completed_sessions}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200">
          <div className="text-slate-500">Minutes Practiced</div>
          <div className="text-4xl font-bold mt-2">{progress.total_minutes}</div>
        </div>
      </div>

      <section className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
        <h2 className="text-xl font-bold">Most Common Mistake Areas</h2>
        {progress.mistake_trends?.length === 0 ? (
          <p className="text-slate-600">No mistakes recorded yet. Keep practicing!</p>
        ) : (
          <ul className="space-y-2">
            {progress.mistake_trends.map((m: any) => (
              <li key={m.error_type} className="flex justify-between p-3 bg-slate-50 rounded-xl">
                <span className="capitalize font-medium">{m.error_type.replace('_', ' ')}</span>
                <span className="font-bold text-slate-700">{m.count}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
