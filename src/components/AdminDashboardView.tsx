import React, { useEffect, useState } from 'react';
import { Activity, Shield, Trash2, Users } from 'lucide-react';
import { adminApi } from '../services/backend';

interface AdminDashboardViewProps {
  onToast: (msg: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onToast }) => {
  const [overview, setOverview] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [discussions, setDiscussions] = useState<any[]>([]);
  const [providers, setProviders] = useState<any[]>([]);
  const [tab, setTab] = useState<'overview' | 'students' | 'groups' | 'moderation' | 'providers'>('overview');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, st, gr, di, pr] = await Promise.all([
        adminApi.getOverview(),
        adminApi.getStudents(),
        adminApi.getGroups(),
        adminApi.getDiscussions(),
        fetch('/api/ai/providers').then((r) => r.json()),
      ]);
      setOverview(ov);
      setStudents(st.students);
      setGroups(gr.groups);
      setDiscussions(di.discussions);
      setProviders(pr.providers || []);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading Administrator Dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-1">
            <Shield className="w-3.5 h-3.5" /> Administrator Console
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Management</h1>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'overview', label: 'Overview & Health' },
          { id: 'students', label: `Students (${students.length})` },
          { id: 'groups', label: `Study Groups (${groups.length})` },
          { id: 'moderation', label: `Moderation (${discussions.length})` },
          { id: 'providers', label: `AI Providers (${providers.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              tab === t.id ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Total Students', val: overview.stats.totalStudents },
              { label: 'Active Students', val: overview.stats.activeStudents },
              { label: 'Suspended', val: overview.stats.suspendedStudents },
              { label: 'Study Groups', val: overview.stats.totalGroups },
              { label: 'Activities', val: overview.stats.totalActivities },
              { label: 'Quiz Attempts', val: overview.stats.totalQuizzes },
            ].map((c) => (
              <div key={c.label} className="bg-white p-4 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500">{c.label}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{c.val}</div>
              </div>
            ))}
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" /> System & API Health
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500 block">Database</span>
                <span className="font-semibold text-emerald-700">{overview.systemHealth.database}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500 block">Gemini AI</span>
                <span className={`font-semibold ${overview.systemHealth.geminiConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {overview.systemHealth.geminiConfigured ? 'Configured' : 'Not Configured'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500 block">YouTube Data API</span>
                <span className={`font-semibold ${overview.systemHealth.youtubeConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {overview.systemHealth.youtubeConfigured ? 'Configured' : 'Not Configured'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <span className="text-slate-500 block">Video Provider (Veo)</span>
                <span className={`font-semibold ${overview.systemHealth.veoConfigured ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {overview.systemHealth.veoConfigured ? 'Configured' : 'Not Configured'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Level</th>
                <th className="px-4 py-3">Activities</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{s.name}</div>
                    <div className="text-xs text-slate-500">{s.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{s.academic_level || 'Undergraduate'}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">{s.activity_count}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        s.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={async () => {
                        const nextStatus = s.status === 'active' ? 'suspended' : 'active';
                        await adminApi.setStudentStatus(s.id, nextStatus);
                        onToast(`Student ${s.name} marked ${nextStatus}.`);
                        loadAll();
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      {s.status === 'active' ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'groups' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((g) => (
            <div key={g.id} className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-900">{g.name}</h4>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {g.member_count}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Created by {g.creator_name || 'Student'} • {g.discussion_count} posts</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'providers' && (
        <div className="space-y-3">
          {providers.map((p) => (
            <div key={p.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{p.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${p.configured ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {p.configured ? 'Configured' : `Missing ${p.envKey}`}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Model: <span className="font-mono">{p.selectedModel}</span> • Usage: {p.usageCount} • Status: {p.lastStatus}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={async () => {
                    const res = await fetch(`/api/ai/providers/${p.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      credentials: 'include',
                      body: JSON.stringify({ enabled: !p.enabled }),
                    });
                    if (res.ok) {
                      onToast(`${p.name} ${!p.enabled ? 'enabled' : 'disabled'}.`);
                      loadAll();
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${p.enabled ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}
                >
                  {p.enabled ? 'Enabled' : 'Disabled'}
                </button>
                <button
                  onClick={async () => {
                    const res = await fetch(`/api/ai/providers/${p.id}/test`, {
                      method: 'POST',
                      credentials: 'include',
                    });
                    const data = await res.json();
                    onToast(data.message || 'Test completed');
                    loadAll();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Test Connection
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'moderation' && (
        <div className="space-y-2">
          {discussions.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">
              No group discussions to moderate.
            </div>
          ) : (
            discussions.map((d) => (
              <div key={d.id} className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-800">{d.author_name}</span> in <span className="font-semibold">{d.group_name}</span>
                  </div>
                  <p className="text-sm text-slate-800 mt-1">{d.message}</p>
                </div>
                <button
                  onClick={async () => {
                    await adminApi.deleteDiscussion(d.id);
                    onToast('Discussion message removed.');
                    loadAll();
                  }}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                  title="Remove message"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
