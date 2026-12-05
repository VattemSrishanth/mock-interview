import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Building,
  Award,
  ShieldCheck,
  CheckCircle,
  ArrowRight,
  Send,
  Star,
  FileCheck,
} from 'lucide-react';

export default function RecruiterPipelineDrawer({
  isOpen,
  onClose,
  candidate,
  onAdvanceStage,
}) {
  const [isAdvancing, setIsAdvancing] = useState(false);

  useEffect(() => {
    if (!isOpen || !candidate) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, candidate, onClose]);

  if (!isOpen || !candidate) return null;

  const stages = [
    { key: 'APPLIED', label: 'Applied' },
    { key: 'SCREENING_PASSED', label: 'Screening Passed' },
    { key: 'TECHNICAL_ROUND', label: 'Technical Round' },
    { key: 'SYSTEM_DESIGN_ROUND', label: 'System Design' },
    { key: 'BAR_RAISER', label: 'Bar Raiser' },
    { key: 'OFFER_EXTENDED', label: 'Offer Extended' },
  ];

  const currentIdx = stages.findIndex((s) => s.key === candidate.stage);

  const handleAdvance = async (nextKey) => {
    setIsAdvancing(true);
    try {
      if (onAdvanceStage) {
        await onAdvanceStage(candidate.applicationId, nextKey);
      }
    } finally {
      setIsAdvancing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Candidate Pipeline Inspection"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl h-full bg-zinc-950 border-l border-zinc-800 shadow-2xl flex flex-col justify-between overflow-y-auto text-zinc-100">
        <div>
          <div className="h-1 w-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600" />
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-lg">
                  {candidate.candidateName ? candidate.candidateName.charAt(0) : 'C'}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    {candidate.candidateName}
                    {candidate.proctoringVerified && (
                      <span title="Verified Authentic Proctoring">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-zinc-400">{candidate.candidateEmail}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Pipeline Drawer"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 my-5">
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
                <span className="text-[10px] text-zinc-400 font-medium block mb-0.5">Overall Score</span>
                <span className="text-xl font-bold text-orange-400">{candidate.overallScore}%</span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
                <span className="text-[10px] text-zinc-400 font-medium block mb-0.5">Percentile</span>
                <span className="text-xl font-bold text-emerald-400">Top {100 - Math.round(candidate.percentileRank)}%</span>
              </div>
              <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
                <span className="text-[10px] text-zinc-400 font-medium block mb-0.5">Verdict</span>
                <span className="text-xs font-mono font-bold text-amber-300 block truncate">{candidate.hiringVerdict}</span>
              </div>
            </div>

            {/* Pipeline Stage Stepper */}
            <div className="space-y-2 mb-6">
              <span className="text-xs font-semibold text-zinc-300">Recruitment Pipeline Progression</span>
              <div className="p-4 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-3">
                {stages.map((stage, idx) => {
                  const isPassed = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div key={stage.key} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            isCurrent
                              ? 'bg-orange-500 text-zinc-950 ring-2 ring-orange-400/50'
                              : isPassed
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-zinc-800 text-zinc-500'
                          }`}
                        >
                          {isPassed ? <CheckCircle className="w-3.5 h-3.5" /> : idx + 1}
                        </div>
                        <span className={isCurrent ? 'font-bold text-white' : isPassed ? 'text-zinc-300' : 'text-zinc-500'}>
                          {stage.label}
                        </span>
                      </div>

                      {!isPassed && idx === currentIdx + 1 && (
                        <button
                          type="button"
                          disabled={isAdvancing}
                          onClick={() => handleAdvance(stage.key)}
                          className="px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 text-[11px] font-semibold flex items-center gap-1 transition-all"
                        >
                          Advance <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Skills Observed */}
            {candidate.topSkills && candidate.topSkills.length > 0 && (
              <div className="space-y-2 mb-6">
                <span className="text-xs font-semibold text-zinc-300">Verified Technical Competencies</span>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.topSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-1 rounded-lg text-xs bg-orange-500/10 text-orange-300 border border-orange-500/20 font-medium"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Signature Reference Card */}
            {candidate.certificateSignature && (
              <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800 space-y-1">
                <div className="flex items-center gap-2 text-xs text-zinc-300 font-semibold">
                  <FileCheck className="w-4 h-4 text-emerald-400" /> Digital Certificate Reference
                </div>
                <p className="text-[10px] font-mono text-zinc-400 truncate">{candidate.certificateSignature}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-zinc-800 bg-zinc-900/60 flex items-center justify-between">
          <span className="text-xs text-zinc-400">Target: {candidate.targetCompany}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-white transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
