import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import NavHeader from '../components/NavHeader';

export default function HistoryPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/sessions')
      .then(setSessions)
      .catch((err: any) => setError(err?.message || 'Failed to load history.'));
  }, []);

  return (
    <main className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6">
      <NavHeader />
      <h1 className="text-3xl font-bold">Session History</h1>
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-sm">{error}</div>
      )}
      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {sessions.length === 0 ? (
          <p className="p-6 text-slate-600">No practice sessions yet.</p>
        ) : (
          sessions.map((s) => (
            <div key={s.id} className="p-4 flex justify-between items-center gap-3">
              <div>
                <div className="font-bold text-lg">{s.scenario_title}</div>
                <div className="text-sm text-slate-500">
                  {new Date(s.started_at).toLocaleString()} • {s.status}
                </div>
              </div>
              {s.status === 'active' ? (
                <Link
                  to={`/session/${s.id}`}
                  className="px-4 py-2 rounded-lg bg-amber-50 text-amber-800 font-semibold shrink-0"
                >
                  Continue
                </Link>
              ) : (
                <Link
                  to={`/session/${s.id}/report`}
                  className="px-4 py-2 rounded-lg bg-blue-50 text-blue-700 font-semibold shrink-0"
                >
                  Report
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </main>
  );
}
