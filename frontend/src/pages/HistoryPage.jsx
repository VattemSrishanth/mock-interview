import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { interviewApi } from '../api/interview';
import ScorecardQuickPreviewModal from '../components/ScorecardQuickPreviewModal';
import { exportInterviewHistoryCsv } from '../utils/reportExportUtils';
import { 
  History, 
  Search, 
  Filter, 
  Trash2, 
  PlayCircle, 
  Clock, 
  ChevronRight,
  X,
  RotateCcw,
  AlertCircle,
  Download
} from 'lucide-react';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [previewInterview, setPreviewInterview] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setErrorMessage('');
    try {
      const data = await interviewApi.getAll();
      setInterviews(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load history:', err);
      setErrorMessage('Failed to load interview history. Please refresh and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this interview record?')) {
      setErrorMessage('');
      try {
        await interviewApi.delete(id);
        setInterviews((prev) => prev.filter((i) => i.id !== id));
      } catch (err) {
        setErrorMessage('Failed to delete interview record. Please try again.');
      }
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilters = Boolean(normalizedQuery || filterDifficulty !== 'ALL' || filterStatus !== 'ALL');

  const resetFilters = () => {
    setSearchQuery('');
    setFilterDifficulty('ALL');
    setFilterStatus('ALL');
  };

  const formatSessionDate = (value) => {
    if (!value) return 'Date unavailable';
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return 'Date unavailable';
    return parsed.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const filteredInterviews = interviews
    .filter((item) => {
      const matchesSearch = !normalizedQuery ||
                            item.jobRole?.toLowerCase().includes(normalizedQuery) ||
                            item.interviewType?.toLowerCase().includes(normalizedQuery);
      const matchesDiff = filterDifficulty === 'ALL' || item.difficulty === filterDifficulty;
      const matchesStatus = filterStatus === 'ALL' || (filterStatus === 'COMPLETED' ? item.status === 'COMPLETED' : item.status !== 'COMPLETED');
      return matchesSearch && matchesDiff && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'HIGHEST_SCORE') {
        return (Number(b.overallScore) || 0) - (Number(a.overallScore) || 0);
      }
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() || 0 : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() || 0 : 0;
      if (sortBy === 'OLDEST') {
        return timeA - timeB;
      }
      return timeB - timeA;
    });

  const completedWithScores = interviews.filter(
    (item) => item.status === 'COMPLETED' && item.overallScore != null && !Number.isNaN(Number(item.overallScore))
  );
  const avgHistoryScore = completedWithScores.length > 0
    ? Math.round(completedWithScores.reduce((sum, item) => sum + Number(item.overallScore), 0) / completedWithScores.length)
    : null;
  const bestHistoryScore = completedWithScores.length > 0
    ? Math.max(...completedWithScores.map((item) => Number(item.overallScore)))
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider flex items-center gap-2 text-orange-400 mb-2">
            <History className="w-3.5 h-3.5" /> Session Archive / Records
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Interview History &amp; Archive
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Review past scores, question breakdowns, and trajectory progression
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {filteredInterviews.length > 0 && (
            <button
              type="button"
              onClick={() => exportInterviewHistoryCsv(filteredInterviews)}
              className="px-3.5 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-semibold text-xs flex items-center gap-1.5 transition"
              title="Download filtered archive as CSV"
            >
              <Download className="w-3.5 h-3.5 text-orange-400" />
              <span>Export CSV</span>
            </button>
          )}
          <Link
            to="/create"
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <PlayCircle className="w-4 h-4 stroke-[2.5]" /> Start New Interview
          </Link>
        </div>
      </div>

      {/* Summary KPI Strip */}
      {!loading && interviews.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Total Sessions</div>
            <div className="mt-1 text-2xl font-bold text-white">{interviews.length}</div>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Completed</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{completedWithScores.length}</div>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Average Score</div>
            <div className="mt-1 text-2xl font-bold text-orange-400">{avgHistoryScore != null ? `${avgHistoryScore}%` : '—'}</div>
          </div>
          <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">Best Score</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">{bestHistoryScore != null ? `${bestHistoryScore}%` : '—'}</div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3 text-xs text-red-400">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
            className="p-1 rounded-lg hover:bg-red-500/15 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by role or category..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-10 pr-9 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-zinc-400 shrink-0" />
          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 w-full sm:w-auto"
            title="Filter by Difficulty"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy / Foundational</option>
            <option value="Medium">Medium / Standard</option>
            <option value="Hard">Hard / Senior</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 w-full sm:w-auto"
            title="Filter by Session Status"
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="IN_PROGRESS">In Progress</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500 w-full sm:w-auto"
            title="Sort Results"
          >
            <option value="NEWEST">Newest First</option>
            <option value="HIGHEST_SCORE">Highest Score</option>
            <option value="OLDEST">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Quick Status Tabs */}
      {!loading && interviews.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'All Sessions' },
            { id: 'COMPLETED', label: 'Completed' },
            { id: 'IN_PROGRESS', label: 'In Progress' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                filterStatus === tab.id
                  ? 'bg-orange-500/15 border-orange-500/40 text-orange-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Interviews Table / List */}
      <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
        {!loading && interviews.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
            <span>
              Showing <span className="font-semibold text-white">{filteredInterviews.length}</span> of{' '}
              <span className="font-semibold text-white">{interviews.length}</span> interviews
            </span>
            {hasActiveFilters && filteredInterviews.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition"
              >
                <RotateCcw className="w-3 h-3" />
                Reset filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="py-16 flex justify-center items-center">
            <div className="w-8 h-8 rounded-full border-2 border-orange-500/20 border-t-orange-400 animate-spin" />
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-xs sm:text-sm text-zinc-400">
              {interviews.length === 0
                ? 'No mock interviews recorded yet.'
                : 'No interview records found matching your filters.'}
            </p>
            {interviews.length === 0 ? (
              <Link
                to="/create"
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 font-bold text-xs px-4 py-2 transition"
              >
                <PlayCircle className="w-4 h-4" />
                Start Your First Interview
              </Link>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredInterviews.map((item) => {
              const isCompleted = item.status === 'COMPLETED';
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (isCompleted) navigate(`/interviews/${item.id}/result`);
                    else navigate(`/interviews/${item.id}`);
                  }}
                  className="p-4 rounded-xl bg-zinc-950/70 hover:bg-zinc-900 border border-zinc-800 hover:border-orange-500/35 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white group-hover:text-orange-400 transition">
                        {item.jobRole}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono">
                        {item.interviewType}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                        item.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        item.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {item.difficulty}
                      </span>
                    </div>

                    <div className="text-xs text-zinc-400 flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-zinc-500" />
                        {formatSessionDate(item.createdAt)}
                      </span>
                      <span>&bull;</span>
                      <span>{item.questions?.length || 5} questions</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                    {isCompleted && item.overallScore != null ? (
                      <div className="text-right">
                        <div className="text-base font-bold text-orange-400">{item.overallScore}%</div>
                        <div className="text-[10px] text-zinc-400">Scorecard</div>
                      </div>
                    ) : (
                      <span className="text-xs text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        Incomplete
                      </span>
                    )}

                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewInterview(item);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold text-orange-300 hover:text-white bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/25 rounded-lg transition"
                          title="Quick Scorecard Preview"
                        >
                          Quick View
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDelete(item.id, e)}
                        aria-label={`Delete ${item.jobRole} session`}
                        className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                        title="Delete Session"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ScorecardQuickPreviewModal
        isOpen={Boolean(previewInterview)}
        onClose={() => setPreviewInterview(null)}
        interview={previewInterview}
      />
    </div>
  );
}
