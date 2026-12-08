import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { authApi } from '../api/auth';
import {
  Mail,
  RefreshCw,
  Trash2,
  Inbox as InboxIcon,
  ShieldCheck,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Clock,
  ArrowLeft,
  KeyRound
} from 'lucide-react';

export default function InboxPage() {
  const [searchParams] = useSearchParams();
  const emailFilter = searchParams.get('email') || '';

  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const fetchInbox = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const data = await authApi.getInbox(emailFilter);
      setMessages(data || []);
      // Auto-select latest message if none selected
      setSelectedMessage((prev) => {
        if (!data || data.length === 0) return null;
        if (!prev) return data[0];
        const stillExists = data.find((m) => m.id === prev.id);
        return stillExists || data[0];
      });
    } catch (err) {
      console.error('Failed to fetch inbox messages:', err);
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, [emailFilter]);

  // Initial load and periodic polling every 4 seconds
  useEffect(() => {
    fetchInbox();
    const interval = setInterval(() => {
      fetchInbox();
    }, 4000);
    return () => clearInterval(interval);
  }, [fetchInbox]);

  const handleClearInbox = async () => {
    if (!window.confirm('Are you sure you want to clear your mailbox?')) return;
    try {
      await authApi.clearInbox();
      setMessages([]);
      setSelectedMessage(null);
    } catch (err) {
      console.error('Failed to clear inbox:', err);
    }
  };

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopied(true);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Mailbox Top Bar */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
            <Mail className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Candidate Secure Mailbox
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                Live Inbox
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              {emailFilter ? `Showing inbox for: ${emailFilter}` : 'Dedicated verification email receiver'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchInbox(true)}
            disabled={refreshing}
            className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-medium flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50"
            title="Refresh inbox"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-orange-400' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {messages.length > 0 && (
            <button
              onClick={handleClearInbox}
              className="px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-medium flex items-center gap-1.5 transition active:scale-95"
              title="Clear mailbox"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}

          <Link
            to="/register"
            className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-zinc-950 text-xs font-bold flex items-center gap-1.5 transition active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Register</span>
          </Link>
        </div>
      </header>

      {/* Main Mailbox View */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid lg:grid-cols-12 gap-6">
        {/* Left Column: Email List */}
        <div className="lg:col-span-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col min-h-[500px]">
          <div className="px-4 py-3 border-b border-zinc-800 bg-zinc-900/90 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
              <InboxIcon className="w-4 h-4 text-orange-400" />
              <span>Incoming Messages ({messages.length})</span>
            </span>
            <span className="text-[10px] font-mono text-zinc-500">Auto-updates in real time</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-zinc-800/80">
            {loading ? (
              <div className="p-8 text-center text-xs text-zinc-500 flex flex-col items-center justify-center gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-orange-400" />
                <span>Loading mailbox messages...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-950 flex items-center justify-center border border-zinc-800">
                  <Mail className="w-6 h-6 text-zinc-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-300">Your mailbox is empty</h3>
                  <p className="text-xs text-zinc-500 max-w-xs mt-1">
                    When you click <strong>"Send Code"</strong> on the registration portal, your 6-digit verification email will arrive here instantly.
                  </p>
                </div>
                <Link
                  to="/register"
                  className="mt-2 inline-flex items-center gap-1 text-xs text-orange-400 hover:text-orange-300 font-medium"
                >
                  <span>Go to Registration Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              messages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id;
                return (
                  <button
                    key={msg.id}
                    onClick={() => setSelectedMessage(msg)}
                    className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-orange-500/10 border-l-4 border-l-orange-500'
                        : 'hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                        <span className="w-2 h-2 rounded-full bg-orange-400 shrink-0" />
                        <span className="truncate">{msg.from}</span>
                      </span>
                      <span className="text-[10px] text-zinc-500 shrink-0 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Now'}
                        </span>
                      </span>
                    </div>

                    <div className="text-xs font-semibold text-zinc-200 truncate">
                      {msg.subject}
                    </div>

                    <div className="text-[11px] text-zinc-400 truncate">
                      To: <span className="text-orange-300">{msg.to}</span> — {msg.previewText}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Email Reader */}
        <div className="lg:col-span-7 bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col min-h-[500px]">
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Email Header */}
              <div className="p-6 border-b border-zinc-800 bg-zinc-900/90">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {selectedMessage.subject}
                    </h2>
                    <div className="mt-2 space-y-1 text-xs text-zinc-400">
                      <div>
                        <strong className="text-zinc-300">From:</strong> {selectedMessage.from}
                      </div>
                      <div>
                        <strong className="text-zinc-300">To:</strong>{' '}
                        <span className="text-orange-300 font-medium">{selectedMessage.to}</span>
                      </div>
                      <div>
                        <strong className="text-zinc-300">Received:</strong>{' '}
                        {selectedMessage.sentAt ? new Date(selectedMessage.sentAt).toLocaleString() : 'Just now'}
                      </div>
                    </div>
                  </div>

                  {/* Quick Code Display & Copy Widget */}
                  {selectedMessage.code && (
                    <div className="bg-zinc-950 border border-orange-500/30 rounded-xl p-3 flex flex-col items-center gap-1.5 shrink-0">
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold flex items-center gap-1">
                        <KeyRound className="w-3 h-3 text-orange-400" />
                        <span>Security Code</span>
                      </span>
                      <span className="text-xl font-mono font-bold tracking-widest text-orange-400">
                        {selectedMessage.code}
                      </span>
                      <button
                        onClick={() => handleCopyCode(selectedMessage.code)}
                        className="px-2.5 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 text-orange-300 border border-orange-500/30 text-[10px] font-semibold flex items-center gap-1 transition"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Email HTML Body */}
              <div className="flex-1 p-6 overflow-y-auto">
                {selectedMessage.bodyHtml ? (
                  <div
                    className="email-body-container bg-zinc-950 rounded-xl border border-zinc-800 p-4 sm:p-6"
                    dangerouslySetInnerHTML={{ __html: selectedMessage.bodyHtml }}
                  />
                ) : (
                  <div className="text-xs text-zinc-300 whitespace-pre-wrap font-mono">
                    {selectedMessage.previewText}
                  </div>
                )}
              </div>

              {/* Clean Status Footer */}
              <div className="p-3.5 px-6 border-t border-zinc-800 bg-zinc-900/40 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Delivered securely to candidate mailbox</span>
                </span>
                <Link
                  to="/register"
                  className="text-zinc-400 hover:text-white transition flex items-center gap-1 text-[11px]"
                >
                  <span>Return to form</span>
                  <ArrowLeft className="w-3 h-3 rotate-180" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
              <Mail className="w-10 h-10 mb-2 stroke-1" />
              <p className="text-xs">Select a message from the list to preview</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

