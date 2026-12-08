import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import { interviewApi } from '../api/interview';
import { Link } from 'react-router-dom';
import BillingAndReferralsTab from '../components/BillingAndReferralsTab';
import { 
  User, 
  GraduationCap, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Trophy, 
  Flame, 
  Search,
  X,
  ShieldCheck,
  Award,
  ExternalLink,
  Share2,
  Copy,
  Check,
  Zap
} from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'leaderboard'
  const [formData, setFormData] = useState({
    name: user?.name || '',
    targetRole: user?.targetRole || 'Frontend Developer',
    experience: user?.experience || 'Fresher',
    careerGoal: user?.careerGoal || '',
    skills: user?.skills || ['React', 'JavaScript', 'REST APIs']
  });

  const [availableSkills, setAvailableSkills] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [leaderboardSearch, setLeaderboardSearch] = useState('');
  const [credentials, setCredentials] = useState([]);
  const [loadingCredentials, setLoadingCredentials] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const successTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const jobRoles = [
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Data Engineer',
    'Machine Learning Engineer',
    'Software Engineer',
    'System Architect'
  ];

  const experienceLevels = [
    'Fresher',
    'Junior (1-2 years)',
    'Mid-Level (3-5 years)',
    'Senior (5+ years)'
  ];

  useEffect(() => {
    // Fetch available skills
    authApi.getSkills()
      .then((skills) => {
        if (Array.isArray(skills) && skills.length > 0) {
          setAvailableSkills(skills);
        } else {
          setAvailableSkills([
            'React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS',
            'Java', 'Spring Boot', 'Spring Data JPA', 'Microservices', 'SQL',
            'Python', 'Docker', 'Kubernetes', 'AWS', 'REST APIs', 'System Design', 'Communication'
          ]);
        }
      })
      .catch(() => {
        setAvailableSkills([
          'React', 'JavaScript', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS',
          'Java', 'Spring Boot', 'Spring Data JPA', 'Microservices', 'SQL',
          'Python', 'Docker', 'Kubernetes', 'AWS', 'REST APIs', 'System Design', 'Communication'
        ]);
      });
  }, []);

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      setLoadingLeaderboard(true);
      authApi.getLeaderboard()
        .then((data) => setLeaderboard(Array.isArray(data) ? data : []))
        .catch((err) => console.error("Leaderboard fetch failed:", err))
        .finally(() => setLoadingLeaderboard(false));
    } else if (activeTab === 'credentials') {
      setLoadingCredentials(true);
      interviewApi.getAll()
        .then((data) => {
          const list = Array.isArray(data) ? data : [];
          setCredentials(list.filter((i) => i.status === 'COMPLETED'));
        })
        .catch((err) => console.error("Credentials fetch failed:", err))
        .finally(() => setLoadingCredentials(false));
    }
  }, [activeTab]);

  const toggleSkill = (skill) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skill);
      const updated = exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill];
      return { ...prev, skills: updated };
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    if (formData.skills.length === 0) {
      setErrorMessage('Please select at least 1 core skill to tailor your interview question generation.');
      setIsSaving(false);
      return;
    }

    try {
      const updatedUser = await authApi.updateProfile({
        name: formData.name.trim(),
        targetRole: formData.targetRole,
        experience: formData.experience,
        careerGoal: formData.careerGoal.trim(),
        avatarUrl: user?.avatarUrl,
        skills: formData.skills
      });

      updateUserProfile(updatedUser);
      setSuccessMessage('Profile and interview preferences updated successfully!');
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
      successTimerRef.current = setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const normalizedSearch = leaderboardSearch.trim().toLowerCase();
  const rankedLeaderboard = leaderboard.map((item, idx) => ({ ...item, globalRank: idx + 1 }));
  const filteredLeaderboard = normalizedSearch
    ? rankedLeaderboard.filter((item) =>
        item.name?.toLowerCase().includes(normalizedSearch) ||
        item.targetRole?.toLowerCase().includes(normalizedSearch)
      )
    : rankedLeaderboard;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Profile Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900/70 border border-zinc-800 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
          <img
            src={user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${user?.name || 'Candidate'}`}
            alt={user?.name}
            className="w-20 h-20 rounded-xl border-2 border-orange-500/40 bg-zinc-950"
          />
          <div className="space-y-1 text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                {user?.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/25 text-orange-400 text-xs font-semibold">
                {user?.targetRole || 'Candidate'}
              </span>
            </div>
            <p className="text-xs text-zinc-400">{user?.email}</p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-2 text-xs text-zinc-300">
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>{user?.interviewStreak || 0} Day Streak</span>
              </div>
              <span>&bull;</span>
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-orange-400" />
                <span>{user?.experience || 'Fresher'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-800 pb-3">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'profile'
              ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile &amp; Career Goals</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'leaderboard'
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Trophy className="w-4 h-4 text-amber-400" />
          <span>Platform Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab('credentials')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'credentials'
              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Verified Credentials &amp; Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('billing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'billing'
              ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          }`}
        >
          <Zap className="w-4 h-4 text-orange-400" />
          <span>Billing &amp; Campus Referrals</span>
        </button>
      </div>

      {/* Tab 1: Profile Settings Form */}
      {activeTab === 'profile' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-6">
          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2.5 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2.5 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-orange-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Registered Email</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-zinc-950/60 border border-zinc-800/70 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-zinc-500 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Target Job Role</label>
                <select
                  value={formData.targetRole}
                  onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-orange-500 transition"
                >
                  {jobRoles.map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Experience Level</label>
                <select
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-orange-500 transition"
                >
                  {experienceLevels.map((lvl) => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Career Goal &amp; Dream Role</label>
              <textarea
                rows={3}
                value={formData.careerGoal}
                onChange={(e) => setFormData({ ...formData, careerGoal: e.target.value })}
                placeholder="e.g. Land a Senior Frontend Engineer position at a top product tech company within 3 months."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-orange-500 transition resize-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Core Competencies &amp; Stack Skills ({formData.skills.length} selected)
              </label>
              <p className="text-[11px] text-zinc-400 mb-3">
                Click badges to add or remove skills used to calibrate AI question generation.
              </p>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 rounded-xl bg-zinc-950/70 border border-zinc-800">
                {availableSkills.map((skill) => {
                  const isSelected = formData.skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                        isSelected
                          ? 'bg-orange-500 text-zinc-950 font-bold'
                          : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-zinc-950 font-bold text-xs sm:text-sm flex items-center gap-2 transition active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving Changes...' : 'Save Preferences'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Platform Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                Top Candidate Standings
              </h2>
              <p className="text-xs text-zinc-400">
                Ranked by average provider score across completed mock simulations
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search candidates..."
                value={leaderboardSearch}
                onChange={(e) => setLeaderboardSearch(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-8 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              {leaderboardSearch && (
                <button
                  type="button"
                  onClick={() => setLeaderboardSearch('')}
                  aria-label="Clear candidate search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {loadingLeaderboard ? (
            <div className="py-12 flex justify-center items-center">
              <div className="w-8 h-8 rounded-full border-2 border-amber-500/20 border-t-amber-400 animate-spin" />
            </div>
          ) : filteredLeaderboard.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-xs text-zinc-400">
                {normalizedSearch
                  ? `No ranked candidates matching "${leaderboardSearch.trim()}".`
                  : 'No ranked candidates available yet.'}
              </p>
              {normalizedSearch && (
                <button
                  type="button"
                  onClick={() => setLeaderboardSearch('')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 pl-2">Rank</th>
                    <th className="pb-3">Candidate</th>
                    <th className="pb-3">Target Track</th>
                    <th className="pb-3 text-center">Streak</th>
                    <th className="pb-3 text-center">Interviews</th>
                    <th className="pb-3 text-right pr-2">Avg Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {filteredLeaderboard.map((item) => {
                    const rank = item.globalRank;
                    const isTop1 = rank === 1;
                    const isCurrentUser = item.id === user?.id;
                    const avg = item.averageScore != null ? Math.round(item.averageScore) : 0;

                    return (
                      <tr
                        key={item.id}
                        className={`transition ${
                          isCurrentUser ? 'bg-orange-500/[0.08] hover:bg-orange-500/[0.12]' : 'hover:bg-zinc-800/40'
                        }`}
                      >
                        <td className="py-3.5 pl-2">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-bold font-mono text-xs ${
                            isTop1 ? 'bg-amber-400 text-zinc-950' :
                            rank === 2 ? 'bg-zinc-300 text-zinc-950' :
                            rank === 3 ? 'bg-amber-700 text-white' :
                            'text-zinc-400 bg-zinc-950 border border-zinc-800'
                          }`}>
                            {rank}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${item.name}`}
                              alt={item.name}
                              className="w-7 h-7 rounded-full bg-zinc-950 border border-zinc-800"
                            />
                            <div>
                              <span className="font-semibold text-white">{item.name}</span>
                              {item.id === user?.id && (
                                <span className="ml-1.5 px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400 text-[10px] font-bold">
                                  You
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-zinc-300">{item.targetRole || 'Software Engineer'}</td>
                        <td className="py-3.5 text-center">
                          <span className="inline-flex items-center gap-1 text-amber-400 font-mono">
                            <Flame className="w-3.5 h-3.5 fill-amber-400" />
                            {item.interviewStreak || 0}d
                          </span>
                        </td>
                        <td className="py-3.5 text-center text-zinc-400 font-mono">
                          {item.totalInterviews || 0}
                        </td>
                        <td className="py-3.5 text-right pr-2">
                          <span className={`font-bold font-mono px-2 py-1 rounded-lg ${
                            avg >= 85 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            avg >= 70 ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {avg}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Verified Credentials & Reports */}
      {activeTab === 'credentials' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 font-bold">
                  <ShieldCheck size={14} /> Verified Placement Credentials Portfolio
                </span>
                <h3 className="text-lg font-bold text-white mt-1">Autonomous Mock Interview Transcripts</h3>
                <p className="text-xs text-zinc-400">
                  Completed mock interviews with verified competency scores, STAR assessments, and shareable verification tokens.
                </p>
              </div>
              <span className="font-mono text-xs text-zinc-400">
                {credentials.length} Completed Credentials
              </span>
            </div>

            {loadingCredentials ? (
              <div className="py-12 text-center text-xs font-mono text-zinc-500">
                Loading verified transcripts...
              </div>
            ) : credentials.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <Award className="w-10 h-10 text-zinc-600 mx-auto" />
                <p className="text-sm text-zinc-400">No completed mock interview transcripts yet.</p>
                <Link
                  to="/create"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 text-zinc-950 font-bold text-xs hover:bg-orange-400 transition"
                >
                  Start Your First Interview Session
                </Link>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {credentials.map((item) => {
                  const score = item.overallScore;
                  const isScored = score != null;
                  const shareUrl = item.shareToken ? `${window.location.origin}/report/${item.shareToken}` : null;
                  const dateStr = item.completedAt ? new Date(item.completedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Completed';

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 space-y-3 hover:border-zinc-700 transition flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[10px] text-zinc-400 uppercase">
                            ID: IV-{String(item.id).padStart(6, '0')} · {dateStr}
                          </span>
                          <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs ${
                            isScored && score >= 85 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            isScored && score >= 70 ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                            'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {isScored ? `${score}%` : 'Practice'}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-white">
                          {item.jobRole || 'Technical Interview'}
                        </h4>

                        <div className="flex flex-wrap gap-2 text-[11px] font-mono text-zinc-400">
                          <span>{item.interviewType || 'General'}</span>
                          <span>•</span>
                          <span>{item.difficulty || 'Standard'}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-zinc-800 flex items-center justify-between text-xs">
                        <Link
                          to={`/interviews/${item.id}/result`}
                          className="text-orange-400 hover:text-orange-300 font-semibold flex items-center gap-1 transition"
                        >
                          View Dossier <ExternalLink size={12} />
                        </Link>

                        {shareUrl && (
                          <button
                            onClick={() => {
                              navigator.clipboard?.writeText(shareUrl);
                              setCopiedId(item.id);
                              if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
                              copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
                            }}
                            className="text-zinc-400 hover:text-white flex items-center gap-1 transition text-[11px]"
                          >
                            {copiedId === item.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                            {copiedId === item.id ? 'Copied' : 'Share URL'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: UPI Billing & Referrals Ledger */}
      {activeTab === 'billing' && (
        <BillingAndReferralsTab />
      )}
    </div>
  );
}

