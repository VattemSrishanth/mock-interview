import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Bot, 
  Sparkles,
  MessageSquare,
  ChevronRight
} from 'lucide-react';
import { coachApi } from '../api/coach';

export default function AiCoachDrawer({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'coach',
      text: "👋 Hi! I'm your IntervAI Career Coach. I can analyze your target role, advise on STAR method strategies, or recommend skills to focus on. How can I assist your interview prep today?"
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [aiStatus, setAiStatus] = useState({ activeProvider: 'IntervAI Neural Engine' });
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      coachApi.getStatus()
        .then((res) => {
          if (res?.activeProvider) {
            setAiStatus(res);
          }
        })
        .catch(() => {});
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isSending) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: text.trim()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsSending(true);

    try {
      const response = await coachApi.chat(text.trim());
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'coach',
          text: response.reply,
          suggestedActions: response.suggestions || response.suggestedActions || []
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'coach',
          text: "I'm having a momentary hitch connecting to the AI neural core. Please try again or rephrase your question.",
          isError: true
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const quickPrompts = [
    "How can I answer 'Tell me about yourself' effectively?",
    "What are common System Design bottlenecks to watch for?",
    "Tips for answering behavioral conflict questions with STAR"
  ];

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-sm transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-label="AI Career Coach"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 h-full flex flex-col shadow-2xl panel-enter">
        {/* Top Accent Strip matching portal modals */}
        <div className="h-1 shrink-0 w-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-600" />

        {/* Header */}
        <div className="px-4 py-3.5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/80 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-orange-500 dark:text-orange-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-zinc-900 dark:text-white text-sm tracking-tight">
                  AI Career Coach
                </h3>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  {aiStatus.activeProvider || 'Online'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Personalized interview advisor & mentor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close AI Coach"
            className="p-1.5 text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Chat Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-zinc-950">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-orange-500/15 text-zinc-900 dark:text-zinc-100 border border-orange-500/30 rounded-br-none'
                      : m.isError
                      ? 'bg-red-500/10 text-red-700 dark:text-red-300 border border-red-500/20 rounded-bl-none'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 rounded-bl-none'
                  }`}
                >
                  {m.text}
                </div>
                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="mt-2 space-y-1.5 pl-1">
                    <p className="font-mono text-[10px] text-orange-500 dark:text-orange-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Suggested Next Steps:
                    </p>
                    {m.suggestedActions.map((action, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 text-[11px] text-zinc-700 dark:text-zinc-300 bg-zinc-100/80 dark:bg-zinc-900/80 px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800"
                      >
                        <ChevronRight className="w-3 h-3 text-orange-500 dark:text-orange-400 shrink-0" />
                        <span>{action}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-900 p-3 rounded-2xl rounded-bl-none border border-zinc-200 dark:border-zinc-800 max-w-[75%]">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-[11px]">AI Coach is crafting advice...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          <div className="px-4 py-3 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/70 dark:bg-zinc-900/40">
            <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-zinc-500 dark:text-zinc-400 mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3 h-3 text-orange-500 dark:text-orange-400" />
              Quick Prompts
            </p>
            <div className="flex flex-wrap gap-1.5">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(p)}
                  className="text-[11px] text-left px-2.5 py-1.5 rounded-lg bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-zinc-800 hover:border-orange-500/40 transition truncate max-w-full"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <div className="p-3 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask for interview tactics, prep advice..."
                className="flex-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-orange-500 transition"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isSending}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-40 text-zinc-950 transition active:scale-95 shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
