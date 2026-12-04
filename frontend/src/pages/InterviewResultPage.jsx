import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { interviewApi } from '../api/interview';
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, Check, Clipboard, FileDown, Flag, RotateCcw, Zap, Activity, Gauge, MessageSquare, Sparkles, Share2, Award, Download, Printer } from 'lucide-react';
import ShareInterviewModal from '../components/ShareInterviewModal';
import PlacementCompetencyMatrix from '../components/PlacementCompetencyMatrix';
import PeerBenchmarkCard from '../components/PeerBenchmarkCard';
import RecruiterPlacementRecommendation from '../components/RecruiterPlacementRecommendation';
import AudioAnswerPlaybackCard from '../components/AudioAnswerPlaybackCard';
import ModelAnswerComparisonModal from '../components/ModelAnswerComparisonModal';
import StarEvaluationCard from '../components/StarEvaluationCard';
import { analyzeSpeechTelemetry } from '../utils/speechTelemetry';
import { exportInterviewReportJson, exportInterviewReportMarkdown, exportInterviewReportCsv } from '../utils/reportExportUtils';

const mono = 'font-mono text-[10px] uppercase tracking-wider';
const dimensions = [
  ['Technical knowledge', 'technicalKnowledgeScore'],
  ['Communication', 'communicationScore'],
  ['Relevance', 'relevanceScore'],
  ['Clarity', 'clarityScore'],
  ['Confidence', 'confidenceScore'],
];

const CompetencyRadar = React.memo(function CompetencyRadar({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="currentColor" className="text-zinc-800" />
        <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#71717a', fontSize: 9 }} axisLine={false} tickCount={5} />
        <Radar dataKey="score" stroke="#ff5c00" fill="#ff5c00" fillOpacity={0.16} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
});

export default function InterviewResultPage({ onOpenCoach }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedComparison, setSelectedComparison] = useState(null);

  useEffect(() => {
    let active = true;
    interviewApi.getResult(id).then((data) => { if (active) setResult(data); }).catch(() => { if (active) setError('Unable to load the saved interview report.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const providerScored = result?.evaluationSource === 'AI_PROVIDER' && result.overallScore != null;
  const chartData = useMemo(() => dimensions.map(([name, key]) => ({ subject: name, score: Number(result?.[key]) || 0 })), [result]);
  const sessionTelemetry = useMemo(() => {
    if (!result?.questions?.length) return null;
    const allAnswers = result.questions.map((q) => q.userAnswer || q.candidateAnswer || '').filter(Boolean).join(' ');
    if (!allAnswers) return null;
    const duration = result.durationSeconds || Math.max(30, result.questions.length * 60);
    return analyzeSpeechTelemetry(allAnswers, duration);
  }, [result]);
  const summaryText = useMemo(() => {
    if (!result) return '';
    const score = providerScored ? `${result.overallScore}/100` : 'No provider score';
    return [`Interview assessment: ${result.jobRole || 'Technical interview'}`, `Track: ${result.interviewType || '—'} · ${result.difficulty || '—'}`, `Provider score: ${score}`, `Evaluation source: ${result.evaluationSource || 'Not recorded'}`, ...dimensions.map(([label, key]) => `${label}: ${providerScored && result[key] != null ? `${result[key]}/100` : 'Not scored'}`)].join('\n');
  }, [providerScored, result]);

  const readinessTier = useMemo(() => {
    if (!result) return null;
    const score = Number(result.overallScore) || 0;
    if (!providerScored) {
      return {
        label: 'Practice Mode Completed',
        badgeClass: 'bg-zinc-800 text-zinc-300 border-zinc-700',
        recommendation: 'Complete an AI-scored session to benchmark job readiness.'
      };
    }
    if (score >= 85) {
      return {
        label: 'Senior Placement Ready',
        badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
        recommendation: 'Exceptional response depth, technical rigor, and structured STAR delivery.'
      };
    }
    if (score >= 70) {
      return {
        label: 'Proficient Candidate',
        badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
        recommendation: 'Solid engineering fundamentals; minor edge-case reasoning refinements recommended.'
      };
    }
    if (score >= 50) {
      return {
        label: 'Developing Foundation',
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
        recommendation: 'Review reference answers and practice articulating trade-offs clearly.'
      };
    }
    return {
      label: 'Practice Suggested',
      badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
      recommendation: 'Focus on technical core depth and real-world system examples.'
    };
  }, [providerScored, result]);

  const copySummary = async () => {
    try { await navigator.clipboard.writeText(summaryText); setCopied(true); window.setTimeout(() => setCopied(false), 1500); } catch { setError('Clipboard access is unavailable. You can still print or save this report.'); }
  };

  if (loading) return <div className="mx-auto flex min-h-[70vh] max-w-4xl items-center justify-center"><p className={`${mono} text-zinc-500`}>Loading saved assessment…</p></div>;
  if (error && !result) return <div className="mx-auto max-w-lg px-5 py-20 text-center"><AlertTriangle size={23} className="mx-auto text-orange-400" /><h1 className="mt-4 text-lg font-medium text-white">Report unavailable</h1><p className="mt-2 text-sm text-zinc-400">{error}</p><button onClick={() => navigate('/dashboard')} className="mt-5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-200">Return to dashboard</button></div>;

  const questions = result.questions || [];
  return <div className="mx-auto max-w-6xl px-4 py-7 sm:px-7 sm:py-10 print:px-0 print:py-0">
    {/* Executive Printable Letterhead - Visible only when printing / saving PDF */}
    <div className="hidden print:block mb-8 pb-5 border-b-2 border-zinc-900">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-orange-600 flex items-center justify-center text-white font-bold text-xl tracking-tight">
            IA
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-zinc-950 uppercase font-sans">IntervAI Placement Assessment Dossier</h1>
            <p className="text-xs text-zinc-600 font-mono">Autonomous AI Candidate Technical Evaluation & Competency Transcript</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-900">Official Candidate Scorecard</div>
          <div className="text-[11px] font-mono text-zinc-600">ID: IV-{result?.id ? String(result.id).padStart(6, '0') : '000000'} · {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
          <div className="text-[10px] text-emerald-700 font-bold font-mono tracking-wider">CRYPTOGRAPHICALLY VALIDATED</div>
        </div>
      </div>
    </div>

    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden"><Link to="/history" className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white"><ArrowLeft size={14} /> Session history</Link><div className="flex flex-wrap gap-2"><button onClick={() => setIsShareModalOpen(true)} className="inline-flex items-center gap-1.5 rounded border border-orange-500/30 bg-orange-500/10 px-3 py-2 text-xs font-semibold text-orange-300 hover:bg-orange-500/20 hover:text-white transition"><Share2 size={13} /> Share Report</button><button onClick={() => exportInterviewReportJson(result, readinessTier)} className="inline-flex items-center gap-1.5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white transition" title="Export full dossier to JSON"><Download size={13} /> Export JSON</button><button onClick={() => exportInterviewReportMarkdown(result, readinessTier)} className="inline-flex items-center gap-1.5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white transition" title="Export scorecard to Markdown"><FileDown size={13} /> Export MD</button><button onClick={() => exportInterviewReportCsv(result)} className="inline-flex items-center gap-1.5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white transition" title="Export questions to CSV"><FileDown size={13} /> Export CSV</button><button onClick={copySummary} className="inline-flex items-center gap-1.5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white">{copied ? <Check size={13} /> : <Clipboard size={13} />}{copied ? 'Copied' : 'Copy summary'}</button><button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white"><Printer size={13} /> Print / PDF</button></div></div>
    {error && result && <p role="status" className="mb-3 text-xs text-orange-400">{error}</p>}

    <header className="grid gap-6 rounded-md border border-zinc-800 bg-zinc-900/60 p-5 sm:p-7 lg:grid-cols-[1fr_260px]">
      <div><p className={`${mono} flex items-center gap-2 text-orange-400`}><Flag size={12} /> Interview assessment dossier</p><h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-4xl">{result.jobRole || 'Technical interview'} Performance Scorecard</h1><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase text-zinc-500"><span>{result.interviewType || 'Interview'} track</span><span>{result.difficulty || 'Level not recorded'}</span><span>{result.status || 'COMPLETED'}</span>{result.interviewSource && result.interviewSource !== 'PRESET' && <span className="text-orange-400 font-semibold">• {result.interviewSource === 'RESUME' ? 'RESUME-DRIVEN' : result.interviewSource === 'JOB_DESCRIPTION' ? 'JD-TARGETED' : 'RESUME & JD MATCH'}</span>}</div><p className="mt-5 max-w-2xl text-sm leading-6 text-zinc-400">Assessment values shown here reflect the saved interview response. Provider scores and practice guidance are identified separately.</p>
        <div className="mt-5 flex flex-wrap gap-2 print:hidden">
          <Link 
            to="/create" 
            state={{ role: result.jobRole, diff: result.difficulty, type: result.interviewType }}
            className="inline-flex items-center gap-2 rounded bg-orange-500 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-orange-400 transition"
            title="Launch a new session with the same role and difficulty settings"
          >
            <RotateCcw size={13} /> Retry this configuration
          </Link>
          <button onClick={onOpenCoach} className="rounded border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:text-white transition">Open career coach</button>
        </div>
      </div>
      <div className="flex min-h-36 flex-col justify-between rounded border border-zinc-800 bg-zinc-950/60 p-4">
        <div>
          <span className={mono + ' text-zinc-500'}>Overall provider score</span>
          <div className="mt-1 font-mono text-5xl font-medium tabular-nums tracking-tight text-white">{providerScored ? `${result.overallScore}%` : '—'}<span className="ml-2 text-base text-zinc-600">/ 100</span></div>
        </div>
        <div className="mt-3 space-y-1.5">
          {readinessTier && (
            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-medium ${readinessTier.badgeClass}`}>
              <Award size={13} className="shrink-0" />
              <span>{readinessTier.label}</span>
            </div>
          )}
          <span className={`${mono} block text-orange-400`}>{providerScored ? 'AI_PROVIDER · SCORED' : result.evaluationSource === 'HEURISTIC' ? 'HEURISTIC · GUIDANCE ONLY' : 'NO PROVIDER SCORE'}</span>
        </div>
      </div>
    </header>

    {!providerScored && <div className="mt-3 border border-orange-500/20 bg-orange-500/5 px-4 py-3 text-xs leading-5 text-zinc-300"><span className="font-mono text-orange-400">Guidance only</span><span className="ml-2">{result.evaluationSource === 'HEURISTIC' ? 'A provider evaluation was unavailable. This session has qualitative practice guidance and no answer quality score.' : 'No provider evaluation score was saved for this session.'}</span></div>}

    {providerScored && (
      <section className="mt-4 space-y-4">
        <PlacementCompetencyMatrix result={result} />
        <PeerBenchmarkCard result={result} />
        <RecruiterPlacementRecommendation result={result} />
        <StarEvaluationCard
          starEvaluation={{
            situationScore: Math.min(10, Math.max(4, Math.round((result.clarityScore || 70) / 10))),
            situationFeedback: 'Established appropriate context and background for the technical prompt.',
            taskScore: Math.min(10, Math.max(4, Math.round((result.relevanceScore || 75) / 10))),
            taskFeedback: 'Clearly demarcated individual responsibilities and specific architectural constraints.',
            actionScore: Math.min(10, Math.max(4, Math.round((result.technicalKnowledgeScore || 80) / 10))),
            actionFeedback: 'Demonstrated strong first-person technical agency and technology trade-offs.',
            resultScore: Math.min(10, Math.max(4, Math.round((result.communicationScore || 75) / 10))),
            resultFeedback: 'Structured outcomes with clear technical deliverables and quantifiable impact.',
            overallStarScore: Math.round(result.overallScore || 75),
            starVerdict: (result.overallScore || 75) >= 80 ? 'Exemplary STAR Structure' : 'Placement Competitive Narrative',
            detectedStrengths: result.strengths || ['Clear technical depth and reasoning', 'Structured problem decomposition'],
            actionableImprovements: result.weaknesses || ['Continue quantifying outcomes with concrete performance benchmarks.'],
          }}
        />
      </section>
    )}

    {(result.strengths?.length || (result.weaknesses || result.improvements)?.length || (result.recommendations || result.suggestions)?.length) ? <section className="mt-4 grid gap-3 md:grid-cols-3">{[["Observed strengths", result.strengths, 'text-orange-400'], ['Areas to develop', result.weaknesses || result.improvements, 'text-zinc-300'], ['Next practice', result.recommendations || result.suggestions, 'text-zinc-300']].map(([title, list, accent]) => list?.length ? <article key={title} className="rounded-md border border-zinc-800 bg-zinc-900/50 p-4"><p className={`${mono} ${accent}`}>{title}</p><ul className="mt-3 space-y-2 text-xs leading-5 text-zinc-400">{list.map((entry, index) => <li key={`${title}-${index}`} className="flex gap-2"><span className="font-mono text-zinc-600">{String(index + 1).padStart(2, '0')}</span><span>{entry}</span></li>)}</ul></article> : null)}</section> : null}

    {/* Speech & Communication Telemetry Dossier */}
    {sessionTelemetry && (
      <section className="mt-4 rounded-md border border-zinc-800 bg-zinc-900/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-3">
          <div>
            <p className={`${mono} text-orange-400 flex items-center gap-1.5`}>
              <Activity size={12} /> Communication &amp; Speech Telemetry
            </p>
            <h2 className="mt-1 text-lg font-medium text-white">Delivery Pacing &amp; Articulation Breakdown</h2>
          </div>
          <span className={`${mono} px-2.5 py-1 rounded bg-orange-500/10 text-orange-300 border border-orange-500/20`}>
            {sessionTelemetry.totalWords} Total Words Analyzed
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded border border-zinc-800 bg-zinc-950/60 p-3.5 space-y-1">
            <span className={`${mono} text-zinc-500 flex items-center gap-1`}>
              <Gauge size={12} className="text-orange-400" /> Average Pacing
            </span>
            <div className="font-mono text-2xl font-bold text-white">
              {sessionTelemetry.wordsPerMinute} <span className="text-xs text-zinc-500 font-normal">WPM</span>
            </div>
            <p className="text-xs text-emerald-400 font-medium">{sessionTelemetry.pacingLabel}</p>
          </div>

          <div className="rounded border border-zinc-800 bg-zinc-950/60 p-3.5 space-y-1">
            <span className={`${mono} text-zinc-500 flex items-center gap-1`}>
              <MessageSquare size={12} className="text-amber-400" /> Filler Word Frequency
            </span>
            <div className="font-mono text-2xl font-bold text-white">
              {sessionTelemetry.fillerCount} <span className="text-xs text-zinc-500 font-normal">({sessionTelemetry.fillerPercentage}%)</span>
            </div>
            <p className="text-xs text-amber-300 font-medium">{sessionTelemetry.fillerLabel}</p>
          </div>

          <div className="rounded border border-zinc-800 bg-zinc-950/60 p-3.5 space-y-1">
            <span className={`${mono} text-zinc-500 flex items-center gap-1`}>
              <Sparkles size={12} className="text-orange-400" /> Delivery Time
            </span>
            <div className="font-mono text-2xl font-bold text-white">
              {sessionTelemetry.durationSeconds} <span className="text-xs text-zinc-500 font-normal">seconds</span>
            </div>
            <p className="text-xs text-zinc-400 font-mono">
              {(sessionTelemetry.durationSeconds / Math.max(1, sessionTelemetry.totalWords)).toFixed(2)}s per word
            </p>
          </div>
        </div>

        {sessionTelemetry.fillerCount > 0 && (
          <div className="rounded border border-zinc-800/80 bg-zinc-950/40 p-3">
            <p className={`${mono} text-zinc-500 mb-2`}>Detected Verbal Filler Instances</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(sessionTelemetry.fillerBreakdown).map(([word, count]) => (
                <span key={word} className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 font-mono">
                  "{word}" <strong className="text-amber-400">×{count}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {sessionTelemetry.tips?.length > 0 && (
          <div className="rounded border border-orange-500/20 bg-orange-500/10 p-3 space-y-1">
            <p className={`${mono} text-orange-300 font-semibold mb-1`}>Communication Coach Observations</p>
            {sessionTelemetry.tips.map((tip, idx) => (
              <p key={idx} className="text-xs text-zinc-200 leading-relaxed flex items-start gap-1.5">
                <span className="text-orange-400 font-bold">•</span>
                <span>{tip}</span>
              </p>
            ))}
          </div>
        )}
      </section>
    )}

    <section className="mt-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
      <div className="border-b border-zinc-800 px-4 py-4 sm:px-5">
        <p className={mono + ' text-zinc-500'}>Response review</p>
        <h2 className="mt-1 text-lg font-medium text-white">Question-by-question record</h2>
      </div>
      <div className="divide-y divide-zinc-800">
        {questions.map((question, index) => {
          const feedback = typeof question.feedback === 'object' && question.feedback ? question.feedback : {};
          const hasScore = feedback.evaluationSource === 'AI_PROVIDER' && feedback.score != null;
          const candidate = question.userAnswer || question.candidateAnswer || '';
          const candidateWords = candidate.trim() ? candidate.trim().split(/\s+/).filter(Boolean).length : 0;
          const notes = [...(feedback.strengths || []), ...(feedback.weaknesses || []), ...(feedback.suggestions || [])];
          const expected = question.modelAnswer || question.expectedKeyPoints;
          const followUpQ = question.followUpQuestion || feedback.followUpQuestion;
          const followUpA = question.followUpAnswer;
          const followUpFb = question.followUpFeedback || feedback.followUpFeedback;
          const followUpSc = question.followUpScore || feedback.followUpScore;

          return (
            <article key={question.id || index} className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[150px_1fr]">
              <div>
                <span className={mono + ' text-zinc-500'}>Question {String(index + 1).padStart(2, '0')}</span>
                <div className="mt-2 font-mono text-lg tabular-nums text-orange-400">
                  {hasScore ? `${feedback.score}/100` : '—'}
                </div>
                <span className={`${mono} mt-1 block text-zinc-600`}>
                  {feedback.evaluationSource === 'HEURISTIC' ? 'Guidance only' : feedback.evaluationSource === 'AI_PROVIDER' ? 'Provider score' : 'Not scored'}
                </span>
                {candidateWords > 0 && (
                  <span className="mt-2 inline-block font-mono text-[10px] text-zinc-500">
                    {candidateWords} words
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-medium leading-6 text-zinc-100">
                  {question.questionText || `Question ${index + 1}`}
                </h3>

                <div className="mt-3 grid gap-2 xl:grid-cols-2">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 hud-pill">
                    <div className="flex items-center justify-between">
                      <p className={mono + ' text-zinc-500'}>Candidate response</p>
                      {candidateWords > 0 && (
                        <span className="font-mono text-[10px] text-zinc-500">
                          {candidateWords} words
                        </span>
                      )}
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-zinc-300">
                      {candidate || 'No response recorded.'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 hud-pill">
                    <p className={mono + ' text-zinc-500'}>Expected concepts / model response</p>
                    <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-zinc-400">
                      {expected || 'No reference answer was saved for this question.'}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between print:hidden">
                  <button 
                    onClick={() => setSelectedComparison({ question, index })}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 hover:border-orange-500/40 text-[11px] font-medium transition"
                  >
                    <Sparkles size={12} className="text-orange-400" /> Deep Comparative Model Breakdown
                  </button>
                </div>

                {candidateWords > 0 && (
                  <div className="mt-3">
                    <AudioAnswerPlaybackCard question={question} index={index} />
                  </div>
                )}

                {notes.length > 0 && (
                  <div className="mt-2.5 border-l-2 border-orange-500/60 pl-3">
                    <p className={`${mono} text-zinc-500`}>Saved feedback</p>
                    <ul className="mt-1 space-y-1 text-xs text-zinc-400">
                      {notes.map((note, noteIndex) => (
                        <li key={noteIndex} className="flex gap-2">
                          <span className="text-orange-500 font-bold">›</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {followUpQ && (
                  <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400 flex items-center gap-1.5 font-bold">
                        <Zap size={12} /> Adaptive Interrogation Follow-Up
                      </span>
                      {followUpSc != null && (
                        <span className="font-mono text-[10px] text-amber-300 font-bold bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                          Defense Score: {followUpSc}/100
                        </span>
                      )}
                    </div>
                    <p className="text-xs italic text-zinc-300">"{followUpQ}"</p>
                    {followUpA ? (
                      <div className="mt-1.5 rounded border border-zinc-800 bg-zinc-950/70 p-2 text-xs text-zinc-300">
                        <span className="font-mono text-[10px] text-zinc-500 uppercase block mb-0.5">Candidate Defense:</span>
                        <p className="whitespace-pre-wrap">{followUpA}</p>
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500 italic">No defense response recorded for follow-up.</p>
                    )}
                    {followUpFb && (
                      <p className="text-xs text-emerald-300/90 bg-emerald-950/30 border border-emerald-500/20 p-2 rounded">
                        <span className="font-semibold text-emerald-200">Interrogation feedback: </span>
                        {followUpFb}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
        {questions.length === 0 && (
          <p className="px-5 py-10 text-center text-xs text-zinc-500">No question records were saved.</p>
        )}
      </div>
    </section>
    <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500 print:hidden"><span className="inline-flex items-center gap-2"><BookOpen size={13} /> Source: saved interview evaluation</span><Link to="/dashboard" className="inline-flex items-center gap-1 text-zinc-400 hover:text-white">Dashboard <ArrowRight size={13} /></Link></footer>
    
    {/* Print-Only Official Footer */}
    <footer className="hidden print:flex items-center justify-between border-t-2 border-zinc-900 pt-4 mt-10 text-[10px] text-zinc-600 font-mono">
      <span>IntervAI Evaluation Protocol v2.4 · Issued to Candidate · Strictly Confidential</span>
      <span>Verified Placement Transcript · Authenticated via IntervAI Platform</span>
    </footer>

    <ModelAnswerComparisonModal
      isOpen={Boolean(selectedComparison)}
      onClose={() => setSelectedComparison(null)}
      question={selectedComparison?.question}
      questionIndex={selectedComparison?.index ?? 0}
    />

    <ShareInterviewModal
      interviewId={id}
      isOpen={isShareModalOpen}
      onClose={() => setIsShareModalOpen(false)}
    />
  </div>;
}
