import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../api/analytics';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  CartesianGrid 
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  Zap,
  PlayCircle,
  Download
} from 'lucide-react';

const SkillChart = React.memo(function SkillChart({ data }) {
  return <ResponsiveContainer width="100%" height="100%">
    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
      <XAxis dataKey="skill" stroke="#71717a" fontSize={11} tickLine={false} />
      <YAxis stroke="#71717a" domain={[0, 100]} fontSize={11} tickLine={false} />
      <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
      <Bar dataKey="score" fill="#fb923c" radius={[6, 6, 0, 0]} />
    </BarChart>
  </ResponsiveContainer>;
});

const TrendChart = React.memo(function TrendChart({ data }) {
  return <ResponsiveContainer width="100%" height="100%">
    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
      <defs><linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ff5c00" stopOpacity={0.35} /><stop offset="95%" stopColor="#ff5c00" stopOpacity={0} /></linearGradient></defs>
      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
      <XAxis dataKey="session" stroke="#71717a" fontSize={11} tickLine={false} />
      <YAxis stroke="#71717a" domain={[40, 100]} fontSize={11} tickLine={false} />
      <Tooltip contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
      <Area type="monotone" dataKey="score" stroke="#ff5c00" strokeWidth={2.5} fillOpacity={1} fill="url(#scoreGrad)" />
    </AreaChart>
  </ResponsiveContainer>;
});

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi.getAnalytics()
      .then((res) => setData(res))
      .catch((err) => console.error("Analytics fetch failed:", err))
      .finally(() => setLoading(false));
  }, []);

  const totalInterviews = data?.totalInterviews || 0;
  const completedInterviews = data?.completedInterviews || 0;
  const avgScore = data?.averageScore ? Math.round(data.averageScore) : 0;
  const readinessLabel = avgScore >= 80 ? 'Tier 1 Hire' : avgScore >= 65 ? 'Tier 2 Ready' : 'Developing';
  const totalQuestions = data?.skillWisePerformance?.reduce((acc, s) => acc + (s.evaluated || 0), 0) || (completedInterviews * 5);
  const skillChartData = useMemo(() => (data?.skillWisePerformance || []).map((item) => ({
    skill: item.skill || item.name || 'Skill', score: Math.round(item.score ?? 0),
  })), [data?.skillWisePerformance]);
  const trendData = useMemo(() => (data?.performanceOverTime || []).map((item, idx) => ({
    session: item.date || `S${idx + 1}`, score: Math.round(item.score ?? 0),
    technical: Math.round(item.technical ?? 0), communication: Math.round(item.communication ?? 0),
  })), [data?.performanceOverTime]);
  const topStrengths = useMemo(() => (data?.topStrengths?.length
    ? data.topStrengths
    : (data?.skillWisePerformance || []).filter((s) => (s.score || 0) >= 75).slice(0, 3)
      .map((s) => `Demonstrated technical strength in ${s.skill} (${s.score}% competency score)`)), [data]);
  const weakestAreas = useMemo(() => data?.weakestAreas?.length
    ? data.weakestAreas : data?.recommendedPractice?.length ? data.recommendedPractice : [], [data]);

  const triggerDownload = (content, mimeType, filename) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    if (!data || completedInterviews === 0) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      summary: {
        averageScore: avgScore,
        bestScore: data?.bestScore ?? null,
        currentStreak: data?.currentStreak ?? 0,
        totalInterviews,
        completedInterviews,
        totalEvaluatedQuestions: totalQuestions,
        readinessIndex: readinessLabel
      },
      skillProficiency: skillChartData,
      scoreTrajectory: trendData,
      topStrengths,
      priorityFocusAreas: weakestAreas
    };
    const dateSlug = new Date().toISOString().slice(0, 10);
    triggerDownload(JSON.stringify(payload, null, 2), 'application/json', `intervai-analytics-${dateSlug}.json`);
  };

  const handleExportCsv = () => {
    if (!data || completedInterviews === 0) return;
    const escapeCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Section', 'Metric / Label', 'Primary Value', 'Secondary Detail'],
      ['Summary', 'Average Score (%)', avgScore, readinessLabel],
      ['Summary', 'Completed Interviews', completedInterviews, `Total: ${totalInterviews}`],
      ['Summary', 'Evaluated Questions', totalQuestions, 'Across rubrics'],
      ...skillChartData.map((s) => ['Skill Proficiency', s.skill, s.score, '/ 100']),
      ...trendData.map((t) => ['Score Trajectory', t.session, t.score, `Tech: ${t.technical} / Comm: ${t.communication}`]),
      ...topStrengths.map((st, idx) => ['Validated Strength', `#${idx + 1}`, st, '']),
      ...weakestAreas.map((w, idx) => ['Priority Focus', `#${idx + 1}`, w, ''])
    ];
    const csvContent = rows.map((row) => row.map(escapeCell).join(',')).join('\n');
    const dateSlug = new Date().toISOString().slice(0, 10);
    triggerDownload(csvContent, 'text/csv;charset=utf-8', `intervai-analytics-${dateSlug}.csv`);
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-orange-500/20 border-t-orange-400 animate-spin" />
        <p className="text-zinc-400 text-sm animate-pulse">Calculating performance metrics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider flex items-center gap-2 text-orange-400 mb-2">
            <BarChart3 className="w-3.5 h-3.5" /> Performance Telemetry / Analytics
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Performance &amp; Readiness Analytics
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            In-depth skill proficiency, score trajectory, and hiring bar benchmarks
          </p>
        </div>
        {completedInterviews > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-zinc-600 hover:text-white transition"
            >
              <Download className="w-3.5 h-3.5 text-orange-400" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-zinc-600 hover:text-white transition"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Export CSV
            </button>
          </div>
        )}
      </div>

      {completedInterviews === 0 ? (
        <div className="p-10 rounded-2xl bg-zinc-900/70 border border-zinc-800 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center mx-auto">
            <BarChart3 className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-bold text-white">No Completed Mock Interviews Yet</h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
            Complete a mock interview to see available provider-backed scores across five dimensions, skill charts, and progress over time.
          </p>
          <div className="pt-2">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-xs transition active:scale-95"
            >
              <PlayCircle className="w-4 h-4" /> Start First Mock Simulation
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
              <div className="text-xs text-zinc-400 mb-1">Average Score</div>
              <div className="text-3xl font-bold text-orange-400">{avgScore}%</div>
              <div className="text-[11px] text-emerald-400 mt-1">
                {avgScore >= 80 ? 'Tier 1 Strong Hire' : 'Solid progress'}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
              <div className="text-xs text-zinc-400 mb-1">Total Evaluated Questions</div>
              <div className="text-3xl font-bold text-white">{totalQuestions}</div>
              <div className="text-[11px] text-orange-400 mt-1">Evaluated across rubrics</div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
              <div className="text-xs text-zinc-400 mb-1">Completed Interviews</div>
              <div className="text-3xl font-bold text-white">{completedInterviews}</div>
              <div className="text-[11px] text-zinc-400 mt-1">Simulations recorded</div>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
              <div className="text-xs text-zinc-400 mb-1">Current Readiness Index</div>
              <div className="text-3xl font-bold text-amber-400">
                {readinessLabel}
              </div>
              <div className="text-[11px] text-zinc-400 mt-1">Product Tech Company Bar</div>
            </div>
          </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* Skill Proficiency Bar Chart */}
        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Skill Proficiency Scores</h3>
              <p className="text-[11px] text-zinc-400">Evaluated average score by technical area</p>
            </div>
            <Zap className="w-4 h-4 text-orange-400" />
          </div>

          <div className="h-64 w-full pt-4">
            <SkillChart data={skillChartData} />
          </div>
        </div>

        {/* Progression Over Time Area Chart */}
        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Score Trajectory Progression</h3>
              <p className="text-[11px] text-zinc-400">Score improvement across chronological sessions</p>
            </div>
            <TrendingUp className="w-4 h-4 text-orange-400" />
          </div>

          <div className="h-64 w-full pt-4">
            <TrendChart data={trendData} />
          </div>
        </div>

      </div>

      {/* Strengths & Focus Areas Matrix */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-emerald-500/20 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            Top Validated Strengths
          </h3>
          <div className="space-y-2 text-xs text-zinc-300">
            {topStrengths.map((s, i) => (
              <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{s}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-amber-500/20 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Priority Focus Areas
          </h3>
          <div className="space-y-2 text-xs text-zinc-300">
            {weakestAreas.map((w, i) => (
              <div key={i} className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                <span>{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
