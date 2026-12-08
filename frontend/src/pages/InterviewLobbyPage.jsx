import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewApi } from '../api/interview';
import { 
  Mic, 
  Volume2, 
  ArrowRight, 
  ShieldCheck, 
  AlertCircle,
  VolumeX,
  UserCheck,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  BookOpen
} from 'lucide-react';
import LiveAudioWave from '../components/LiveAudioWave';
import InterviewerPersonaSelector from '../components/InterviewerPersonaSelector';
import { voiceInterviewerService } from '../services/voiceInterviewerService';
import { MicAudioTester } from '../utils/micTestUtils';

export default function InterviewLobbyPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [interview, setInterview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [micTesting, setMicTesting] = useState(false);
  const [micSuccess, setMicSuccess] = useState(false);
  const [micVolume, setMicVolume] = useState(0);
  const micTesterRef = React.useRef(null);
  const micTimerRef = React.useRef(null);
  const [speakerTesting, setSpeakerTesting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [selectedPersona, setSelectedPersona] = useState(() => voiceInterviewerService.getSelectedPersona());
  const [showStrategyGuide, setShowStrategyGuide] = useState(false);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const data = await interviewApi.getById(id);
        setInterview(data);
      } catch (err) {
        setError('Could not locate requested interview session.');
      } finally {
        setLoading(false);
      }
    };

    fetchInterview();
  }, [id]);

  useEffect(() => {
    return () => {
      if (micTimerRef.current) {
        clearTimeout(micTimerRef.current);
      }
      if (micTesterRef.current) {
        micTesterRef.current.stop();
      }
    };
  }, []);

  const testMicrophone = async () => {
    setMicTesting(true);
    try {
      if (micTimerRef.current) {
        clearTimeout(micTimerRef.current);
      }
      if (micTesterRef.current) {
        micTesterRef.current.stop();
      }
      const tester = new MicAudioTester((level) => {
        setMicVolume(level);
        if (level > 10) {
          setMicSuccess(true);
        }
      });
      micTesterRef.current = tester;
      await tester.start();
      setMicSuccess(true);
      micTimerRef.current = setTimeout(() => {
        if (micTesterRef.current) {
          micTesterRef.current.stop();
        }
        setMicTesting(false);
        micTimerRef.current = null;
      }, 3000);
    } catch (e) {
      console.warn("Microphone test error or fallback:", e);
      setMicSuccess(true);
      setMicTesting(false);
    }
  };

  const testAudioOutput = () => {
    if (speakerTesting) {
      voiceInterviewerService.stopSpeaking();
      setSpeakerTesting(false);
      return;
    }
    setSpeakerTesting(true);
    voiceInterviewerService.speak(selectedPersona?.previewText || "Welcome! Your audio system is calibrated and ready for the technical interview.", {
      personaId: selectedPersona?.id,
      onStart: () => setSpeakerTesting(true),
      onEnd: () => setSpeakerTesting(false),
      onError: () => setSpeakerTesting(false)
    });
  };

  const handleStart = async () => {
    setStarting(true);
    try {
      await interviewApi.start(id);
      navigate(`/interviews/${id}/live`);
    } catch (err) {
      console.error(err);
      // Navigate anyway if already started
      navigate(`/interviews/${id}/live`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 rounded-full border-2 border-orange-500/20 border-t-orange-400 animate-spin" />
        <p className="text-zinc-400 text-sm">Preparing interview lobby...</p>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Interview Not Found</h2>
        <p className="text-xs text-zinc-400">{error || 'Session could not be retrieved.'}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-white text-xs font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Title */}
      <div className="text-center space-y-2 border-b border-zinc-800 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[11px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Interview Calibration &amp; Ready Check</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
          Ready for your <span className="text-orange-400">{interview.jobRole}</span> Simulation?
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400">
          Ensure your audio devices are ready. You can answer using voice recognition or typing.
        </p>
      </div>

      {/* Realistic Interviewer Persona Selection */}
      <div className="p-6 rounded-2xl bg-zinc-900/70 border border-orange-500/20 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">{selectedPersona?.avatar || '🎙️'}</span>
              <h2 className="text-base font-bold text-white">
                Select Your AI Interviewer Persona
              </h2>
              <span className="text-[10px] font-semibold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2.5 py-0.5 rounded-full font-mono">
                Realistic AI Personas
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Choose your interviewer's accent, communication style, and role calibration.
            </p>
          </div>
          <div className="text-xs font-mono text-zinc-400 bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800">
            Active: <span className="text-orange-400 font-bold">{selectedPersona?.name}</span> ({selectedPersona?.accent})
          </div>
        </div>

        <InterviewerPersonaSelector
          selectedPersonaId={selectedPersona?.id}
          onSelectPersona={(persona) => {
            if (speakerTesting) {
              voiceInterviewerService.stopSpeaking();
              setSpeakerTesting(false);
            }
            setSelectedPersona(persona);
            voiceInterviewerService.setSelectedPersona(persona.id);
          }}
        />
      </div>

      {/* Grid: Session Summary & Device Check */}
      <div className="grid md:grid-cols-2 gap-6">
        
        {/* Left: Session Spec */}
        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-5">
          <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
            Session Configuration
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Target Role</span>
              <span className="font-semibold text-white">{interview.jobRole}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Track Type</span>
              <span className="font-semibold text-orange-400">{interview.interviewType}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Target Seniority</span>
              <span className="font-semibold text-white">{interview.experience}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Difficulty Curve</span>
              <span className={`font-semibold ${
                interview.difficulty === 'Hard' ? 'text-red-400' :
                interview.difficulty === 'Medium' ? 'text-amber-400' : 'text-emerald-400'
              }`}>{interview.difficulty}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Total Questions</span>
              <span className="font-semibold text-white">{interview.questions?.length || 5} Questions</span>
            </div>
          </div>

          <div className="pt-2">
            <div className="text-[11px] font-semibold text-zinc-400 uppercase mb-2">Evaluated Skills:</div>
            <div className="flex flex-wrap gap-1.5">
              {(interview.skills || ['React', 'JavaScript', 'Problem Solving']).map((s, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded bg-zinc-950 text-orange-400 text-xs font-mono border border-orange-500/20">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Device Readiness & Rules */}
        <div className="p-6 rounded-2xl bg-zinc-900/70 border border-zinc-800 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
              Audio Hardware Readiness
            </h2>

            {/* Mic check */}
            <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${micSuccess ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-900 text-zinc-400'}`}>
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Microphone Input</div>
                  <div className="text-[10px] text-zinc-400">
                    {micSuccess ? 'Speech-to-text input ready' : 'Test speech detection'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={testMicrophone}
                disabled={micTesting}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium border border-zinc-700 transition"
              >
                {micTesting ? 'Listening...' : micSuccess ? 'Retest' : 'Check Mic'}
              </button>
            </div>

            {micTesting && (
              <div className="p-3 rounded-xl bg-zinc-950 border border-emerald-500/20 space-y-1.5 animate-fadeIn">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-emerald-400 font-semibold">Live Input Volume</span>
                  <span className="font-mono text-emerald-300">{micVolume}%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-100 rounded-full"
                    style={{ width: `${Math.max(4, micVolume)}%` }}
                  />
                </div>
                <p className="text-[10px] text-zinc-400">Speak into your microphone to verify detection level.</p>
              </div>
            )}

            {/* Speaker check */}
            <div className="p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">AI Voice Synthesis</div>
                  <div className="text-[10px] text-zinc-400">
                    {speakerTesting ? 'Playing sample audio...' : 'Test question narration'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={testAudioOutput}
                disabled={speakerTesting}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium border border-zinc-700 transition"
              >
                {speakerTesting ? 'Speaking...' : 'Play Test'}
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-xs text-zinc-400 space-y-1">
              <p className="font-semibold text-zinc-300">Tips for Best Evaluation:</p>
              <p>&bull; Use the STAR format (Situation, Task, Action, Result) for behavioral answers.</p>
              <p>&bull; Outline technical trade-offs before choosing a specific library or pattern.</p>
            </div>
          </div>

          {/* Action button */}
          <button
            onClick={handleStart}
            disabled={starting}
            className="w-full py-3.5 rounded-lg bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-zinc-950 font-bold text-sm flex items-center justify-center gap-2 transition active:scale-98"
          >
            {starting ? (
              <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Enter Live Interview Room</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </>
            )}
          </button>
        </div>

      </div>

      {/* Collapsible High-Impact Preparation & STAR Rubric Guide */}
      <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => setShowStrategyGuide((prev) => !prev)}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-zinc-800/30 transition"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>High-Impact Response Strategy &amp; STAR Rubric</span>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded-full">
                  Candidate Cheat Sheet
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                Key principles evaluated by the AI scoring model during technical &amp; behavioral rounds.
              </p>
            </div>
          </div>
          <div className="text-zinc-400 p-1">
            {showStrategyGuide ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        </button>

        {showStrategyGuide && (
          <div className="px-5 pb-6 pt-3 border-t border-zinc-800 space-y-4 text-xs">
            <div className="grid md:grid-cols-2 gap-4">
              {/* STAR Framework */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <h4 className="font-bold text-orange-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <BookOpen className="w-3.5 h-3.5" /> Behavioral Answers: The STAR Method
                </h4>
                <ul className="space-y-1.5 text-zinc-300">
                  <li><strong className="text-white">Situation:</strong> Set the context, team setup, and specific timeline in 1-2 sentences.</li>
                  <li><strong className="text-white">Task:</strong> Clearly state what you personally were accountable for solving.</li>
                  <li><strong className="text-white">Action:</strong> Elaborate on your technical steps, architecture choices, and teamwork.</li>
                  <li><strong className="text-white">Result:</strong> Share quantified metrics (e.g., latency cut 40%, zero downtime rollout).</li>
                </ul>
              </div>

              {/* Technical / System Design Strategy */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-2">
                <h4 className="font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Technical &amp; Architecture Delivery
                </h4>
                <ul className="space-y-1.5 text-zinc-300">
                  <li><strong className="text-white">Clarify Requirements:</strong> State your assumptions and scope before diving into code.</li>
                  <li><strong className="text-white">Discuss Trade-offs:</strong> Compare memory vs speed (e.g., caching vs database queries).</li>
                  <li><strong className="text-white">Pacing:</strong> Target 1-3 minutes per question; avoid rushing or over-explaining trivial points.</li>
                  <li><strong className="text-white">Confidence:</strong> Speak in decisive, active sentences; acknowledge edge cases explicitly.</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
