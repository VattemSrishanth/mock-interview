import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/admin';
import { 
  ShieldCheck, 
  Users, 
  Layers, 
  Award, 
  Activity, 
  Search,
  X
} from 'lucide-react';

const formatSessionDate = (value) => {
  if (!value) return 'Date unavailable';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'interviews'
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [statsData, usersData, interviewsData] = await Promise.all([
          adminApi.getStats().catch(() => null),
          adminApi.getUsers().catch(() => []),
          adminApi.getInterviews().catch(() => [])
        ]);
        setStats(statsData);
        setUsers(usersData);
        setInterviews(interviewsData);
      } catch (err) {
        console.error("Admin data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-orange-500/20 border-t-orange-400 animate-spin" />
        <p className="text-zinc-400 text-sm animate-pulse">Loading administrative governance platform...</p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.targetRole?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredInterviews = interviews.filter((i) =>
    i.jobRole?.toLowerCase().includes(search.toLowerCase()) ||
    i.interviewType?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider flex items-center gap-2 text-orange-400 mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Operations &amp; Security Management</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Administrator Console
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Global platform analytics, user engagement, and simulated interview audit logs
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Total Candidates</span>
            <Users className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">{stats?.totalUsers ?? users.length}</div>
          <div className="text-[11px] text-emerald-400 mt-1">Platform verified</div>
        </div>

        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Interviews Conducted</span>
            <Layers className="w-4 h-4 text-orange-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">{stats?.totalInterviews ?? interviews.length}</div>
          <div className="text-[11px] text-orange-400 mt-1">Continuous simulations</div>
        </div>

        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Platform Avg Score</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-amber-400">
            {Math.round(stats?.platformAverageScore ?? stats?.averageScore ?? 81)}%
          </div>
          <div className="text-[11px] text-zinc-400 mt-1">Hiring bar calibrated</div>
        </div>

        <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Active Today</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white">{stats?.activeToday ?? 2}</div>
          <div className="text-[11px] text-emerald-400 mt-1">Candidate concurrency</div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'users'
                  ? 'bg-orange-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white bg-zinc-950 border border-zinc-800'
              }`}
            >
              Registered Candidates ({users.length})
            </button>
            <button
              onClick={() => setActiveTab('interviews')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === 'interviews'
                  ? 'bg-orange-500 text-zinc-950'
                  : 'text-zinc-400 hover:text-white bg-zinc-950 border border-zinc-800'
              }`}
            >
              All Platform Interviews ({interviews.length})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs text-zinc-400">
              {activeTab === 'users'
                ? `Showing ${filteredUsers.length} of ${users.length} candidates`
                : `Showing ${filteredInterviews.length} of ${interviews.length} interviews`}
            </span>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-8 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tab 1: Users */}
        {activeTab === 'users' && (
          filteredUsers.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-xs text-zinc-400">
                {search ? `No candidate records match "${search}".` : 'No registered candidates found.'}
              </p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="px-3 py-1.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-300 hover:text-white text-xs font-medium transition"
                >
                  Clear search filter
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3">Candidate</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Target Role</th>
                  <th className="pb-3">Experience</th>
                  <th className="pb-3">Streak</th>
                  <th className="pb-3">Roles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-3.5 font-medium text-white flex items-center gap-2">
                      <img
                        src={u.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.name}`}
                        alt={u.name}
                        className="w-6 h-6 rounded-full border border-orange-500/30"
                      />
                      {u.name}
                    </td>
                    <td className="py-3.5 font-mono text-[11px] text-zinc-400">{u.email}</td>
                    <td className="py-3.5">{u.targetRole || 'Software Engineer'}</td>
                    <td className="py-3.5">{u.experience || 'Fresher'}</td>
                    <td className="py-3.5 font-mono text-amber-400">{u.interviewStreak || 0} days</td>
                    <td className="py-3.5">
                      {u.roles?.map((r) => (
                        <span key={r} className="px-2 py-0.5 rounded text-[10px] bg-zinc-950 border border-zinc-800 font-mono text-zinc-400 mr-1">
                          {r.replace('ROLE_', '')}
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )
        )}

        {/* Tab 2: Interviews */}
        {activeTab === 'interviews' && (
          filteredInterviews.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-xs text-zinc-400">
                {search ? `No interview sessions match "${search}".` : 'No platform interviews recorded yet.'}
              </p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="px-3 py-1.5 rounded-lg bg-orange-500/15 border border-orange-500/30 text-orange-300 hover:text-white text-xs font-medium transition"
                >
                  Clear search filter
                </button>
              )}
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 text-zinc-400 font-semibold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="pb-3">Session ID</th>
                  <th className="pb-3">Job Role</th>
                  <th className="pb-3">Track</th>
                  <th className="pb-3">Difficulty</th>
                  <th className="pb-3">Score</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80 text-zinc-300">
                {filteredInterviews.map((i) => (
                  <tr key={i.id} className="hover:bg-zinc-800/40 transition">
                    <td className="py-3.5 font-mono text-zinc-500">#{i.id}</td>
                    <td className="py-3.5 font-medium text-white">{i.jobRole}</td>
                    <td className="py-3.5">{i.interviewType}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        i.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        i.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {i.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 font-bold text-orange-400">
                      {i.overallScore !== null && i.overallScore !== undefined ? `${i.overallScore}%` : 'N/A'}
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        i.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {i.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-zinc-400 text-[11px]">
                      {formatSessionDate(i.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )
        )}
      </div>
    </div>
  );
}
