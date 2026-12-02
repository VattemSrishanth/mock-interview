import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, LogOut, Palette, Settings2, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authApi } from '../api/auth';

const themes = [
  { id: 'dark', label: 'Console', detail: 'Matte zinc · orange accent', colors: ['#09090b', '#27272a', '#ff5c00'] },
  { id: 'light', label: 'Daylight', detail: 'Clean zinc · orange accent', colors: ['#fafafa', '#ffffff', '#ff5c00'] }
];

const roles = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer',
  'Data Engineer', 'Machine Learning Engineer', 'Software Engineer', 'System Architect'
];

const experienceLevels = ['Fresher', 'Junior (1-2 years)', 'Mid-Level (3-5 years)', 'Senior (5+ years)'];
const difficultyLevels = ['Easy', 'Medium', 'Hard'];
const questionCounts = [3, 5, 8];
const paceTargets = [120, 180, 300];

const getSavedPaceTarget = () => {
  try {
    const parsed = Number(localStorage.getItem('default-interview-pace-seconds'));
    return paceTargets.includes(parsed) ? parsed : 180;
  } catch {
    return 180;
  }
};

const getSavedAutoNarrate = () => {
  try {
    return localStorage.getItem('default-auto-narrate') !== 'false';
  } catch {
    return true;
  }
};

const getSavedDifficulty = () => {
  try {
    const saved = localStorage.getItem('default-interview-difficulty');
    return difficultyLevels.includes(saved) ? saved : 'Medium';
  } catch {
    return 'Medium';
  }
};

export const getSavedQuestionCount = () => {
  try {
    const raw = localStorage.getItem('default-interview-question-count');
    if (!raw) return 5;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return 5;
    return questionCounts.includes(parsed) ? parsed : 5;
  } catch {
    return 5;
  }
};

export default function SettingsPage() {
  const { user, updateUserProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [targetRole, setTargetRole] = useState(user?.targetRole || 'Frontend Developer');
  const [experience, setExperience] = useState(user?.experience || 'Fresher');
  const [defaultDifficulty, setDefaultDifficulty] = useState(getSavedDifficulty);
  const [defaultQuestionCount, setDefaultQuestionCount] = useState(getSavedQuestionCount);
  const [defaultPaceSeconds, setDefaultPaceSeconds] = useState(getSavedPaceTarget);
  const [defaultAutoNarrate, setDefaultAutoNarrate] = useState(getSavedAutoNarrate);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [saveError, setSaveError] = useState(false);

  const saveInterviewDefaults = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage('');
    setSaveError(false);
    try {
      const updatedUser = await authApi.updateProfile({
        name: user?.name || 'Candidate',
        targetRole,
        experience,
        careerGoal: user?.careerGoal || '',
        avatarUrl: user?.avatarUrl,
        skills: user?.skills || []
      });
      updateUserProfile(updatedUser);
      try {
        const validatedCount = questionCounts.includes(Number(defaultQuestionCount)) ? Number(defaultQuestionCount) : 5;
        const validatedPace = paceTargets.includes(Number(defaultPaceSeconds)) ? Number(defaultPaceSeconds) : 180;
        localStorage.setItem('default-interview-difficulty', defaultDifficulty);
        localStorage.setItem('default-interview-question-count', String(validatedCount));
        localStorage.setItem('default-interview-pace-seconds', String(validatedPace));
        localStorage.setItem('default-auto-narrate', String(defaultAutoNarrate));
      } catch {}
      setMessage('Interview defaults saved. New practice sessions will use them.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not save your interview defaults.');
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <header className="border-b border-zinc-800 pb-6">
        <div className="inline-flex items-center gap-2 text-orange-400 font-mono text-[11px] uppercase tracking-wider">
          <Settings2 className="h-3.5 w-3.5" /> Preferences
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">Set up your workspace and interview practice defaults.</p>
      </header>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6" aria-labelledby="appearance-title">
        <div className="mb-4 flex items-center gap-3">
          <span className="rounded-lg bg-orange-500/10 border border-orange-500/20 p-2 text-orange-400"><Palette className="h-4 w-4" /></span>
          <div>
            <h2 id="appearance-title" className="font-bold text-white">Appearance</h2>
            <p className="text-xs text-zinc-400">Pick a theme for your workspace.</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {themes.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setTheme(option.id)}
              aria-pressed={theme === option.id}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${theme === option.id ? 'border-orange-500/60 bg-orange-500/10 ring-1 ring-orange-500/30' : 'border-zinc-800 bg-zinc-950/60 hover:border-zinc-700'}`}
            >
              <span className="flex h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-700">
                {option.colors.map((color) => <span key={color} className="flex-1" style={{ backgroundColor: color }} />)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">{option.label}</span>
                <span className="block text-[11px] text-zinc-400">{option.detail}</span>
              </span>
              {theme === option.id && <CheckCircle2 className="h-4 w-4 text-orange-400" />}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:p-6" aria-labelledby="practice-title">
        <div className="mb-4 flex items-center gap-3">
          <span className="rounded-lg bg-orange-500/10 border border-orange-500/20 p-2 text-orange-400"><Settings2 className="h-4 w-4" /></span>
          <div>
            <h2 id="practice-title" className="font-bold text-white">Interview defaults</h2>
            <p className="text-xs text-zinc-400">These values prefill your next mock interview.</p>
          </div>
        </div>
        <form onSubmit={saveInterviewDefaults} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-zinc-300">
              Target role
              <select value={targetRole} onChange={(event) => setTargetRole(event.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                {roles.map((role) => <option key={role}>{role}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Experience level
              <select value={experience} onChange={(event) => setExperience(event.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                {experienceLevels.map((level) => <option key={level}>{level}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Default difficulty
              <select value={defaultDifficulty} onChange={(event) => setDefaultDifficulty(event.target.value)} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                {difficultyLevels.map((level) => <option key={level}>{level}</option>)}
              </select>
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Default question count
              <select value={defaultQuestionCount} onChange={(event) => setDefaultQuestionCount(Number(event.target.value))} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                <option value={3}>3 Questions (Quick Sprint)</option>
                <option value={5}>5 Questions (Standard)</option>
                <option value={8}>8 Questions (Deep Dive)</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Response pacing target
              <select value={defaultPaceSeconds} onChange={(event) => setDefaultPaceSeconds(Number(event.target.value))} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                <option value={120}>120s (Concise Sprint)</option>
                <option value={180}>180s (Standard STAR)</option>
                <option value={300}>300s (System Design Deep Dive)</option>
              </select>
            </label>
            <label className="block text-xs font-semibold text-zinc-300">
              Auto-narrate questions in Live Room
              <select value={String(defaultAutoNarrate)} onChange={(event) => setDefaultAutoNarrate(event.target.value === 'true')} className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-white focus:border-orange-500 focus:outline-none">
                <option value="true">Enabled (Speak aloud automatically)</option>
                <option value="false">Disabled (Silent focus mode)</option>
              </select>
            </label>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className={`min-h-4 text-xs ${saveError ? 'text-rose-400' : 'text-emerald-400'}`} role="status">{message}</p>
            <button disabled={saving} className="rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-orange-400 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save defaults'}
            </button>
          </div>
        </form>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" aria-labelledby="account-title">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-zinc-950 border border-zinc-800 p-2 text-zinc-300"><UserRound className="h-4 w-4" /></span>
          <div>
            <h2 id="account-title" className="font-bold text-white">Account</h2>
            <p className="text-xs text-zinc-400">Signed in as {user?.email}</p>
          </div>
        </div>
        <button type="button" onClick={handleSignOut} className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-500/25 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/10">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </section>
    </div>
  );
}
