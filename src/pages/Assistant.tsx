import React, { useState, useRef, useEffect } from 'react';
import { Send, User, RefreshCw, Copy, Check, Sparkles } from 'lucide-react';
import { RealisticBotIcon } from '../components/RealisticIcons';
import { AppState, ChatMessage } from '../types';
import { useI18n } from '../i18n';
import { detectMoodFromText, emitMoodVibe } from '../mood';
import {
  DEFAULT_DAILY_GOAL_MINUTES,
  getAvgScreenTime,
  getAvgWellbeing,
  getLast7Days,
} from '../storage';

const SUGGESTED_QUESTIONS = [
  'Warum kann ich nicht aufhören zu scrollen?',
  'Wie kann ich weniger Zeit auf TikTok verbringen?',
  'Warum vergleiche ich mich ständig mit anderen?',
  'Wie schaffe ich es, das Handy vor dem Schlafen wegzulegen?',
  'Was passiert in meinem Gehirn beim Scrollen?',
  'Wie erkenne ich, ob ich zu viel am Handy bin?',
  'Wie starte ich einen Digital Detox?',
  'Was tun, wenn ich mich durch Social Media schlecht fühle?',
];

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Splits on **bold**, *italic*, and `code`
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded text-[11px] font-mono"
          style={{ backgroundColor: 'rgba(40, 184, 92, 0.12)', color: 'var(--ink)' }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API might be blocked
    }
  };

  const formatContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
        return (
          <div key={i} className="font-bold text-sm mt-3 mb-1" style={{ color: 'var(--ink)' }}>
            {renderInlineMarkdown(trimmed.replace(/^#{2,3}\s+/, ''))}
          </div>
        );
      }
      if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.indexOf('**', 2) === trimmed.length - 2) {
        return (
          <div key={i} className="font-bold text-sm mt-3 mb-1" style={{ color: 'var(--ink)' }}>
            {trimmed.slice(2, -2)}
          </div>
        );
      }
      if (trimmed.startsWith('• ') || trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={i} className="pl-2.5 text-sm">
            {renderInlineMarkdown(trimmed.slice(2))}
          </div>
        );
      }
      if (/^\d+\.\s/.test(trimmed)) {
        return (
          <div key={i} className="ml-1 text-xs sm:text-sm">
            {renderInlineMarkdown(trimmed)}
          </div>
        );
      }
      if (trimmed === '') return <div key={i} className="h-1.5" />;
      return (
        <div key={i} className="text-xs sm:text-sm">
          {renderInlineMarkdown(line)}
        </div>
      );
    });
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
          isUser ? 'shadow-sm' : 'icon-badge'
        }`}
        style={
          isUser
            ? {
                background: 'var(--accent)',
                color: 'var(--surface)',
              }
            : undefined
        }
      >
        {isUser ? <User size={16} /> : <RealisticBotIcon size={22} />}
      </div>

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed group ${
          isUser ? 'rounded-tr-xs' : 'rounded-tl-xs'
        }`}
        style={{
          backgroundColor: isUser ? 'var(--accent)' : 'var(--surface)',
          color: isUser ? '#ffffff' : 'var(--ink)',
          border: isUser ? 'none' : '1px solid var(--border-hairline)',
          boxShadow: isUser
            ? '0 4px 14px rgba(25, 75, 53, 0.2)'
            : '0 2px 10px rgba(25, 75, 53, 0.04)',
        }}
      >
        {formatContent(msg.content)}
        <div
          className={`flex items-center gap-2 text-[10px] mt-2 font-medium ${
            isUser ? 'justify-end opacity-70 text-emerald-100' : 'justify-between text-slate-400'
          }`}
        >
          <span>
            {new Date(msg.timestamp).toLocaleTimeString('de-DE', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {!isUser && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-emerald-50 text-slate-400 hover:text-emerald-700 transition-colors"
              title="Antwort kopieren"
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              <span>{copied ? 'Kopiert' : 'Kopieren'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const CHAT_STORAGE_KEY = 'social-buddy-chat-history';

const INITIAL_MESSAGE: ChatMessage = {
  id: '0',
  role: 'assistant',
  content: `Hallo! Schön, dass du den KI-Assistenten von Social Buddy besuchst.

Ich helfe dir dabei, deine Gewohnheiten zu hinterfragen, Ursachen für Endlos-Scrollen zu verstehen und konkrete Alltagsstrategien für weniger Smartphone-Stress zu finden.

Wobei kann ich dich heute unterstützen? Wähle gerne eine Frage unten aus oder tippe deine eigene ein.`,
  timestamp: new Date().toISOString(),
};

function loadStoredMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load chat history:', e);
  }
  return [INITIAL_MESSAGE];
}

interface AssistantProps {
  state: AppState;
}

export default function Assistant({ state }: AssistantProps) {
  const { t } = useI18n();
  const [messages, setMessages] = useState<ChatMessage[]>(loadStoredMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareContext, setShareContext] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch (e) {
      console.error('Failed to save chat history:', e);
    }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    // Instant mood reaction on user message
    const instantVibe = detectMoodFromText(trimmed);
    if (instantVibe !== 'neutral') {
      emitMoodVibe(instantVibe);
    }

    try {
      const last7 = getLast7Days(state.entries);
      const contextPayload = shareContext
        ? {
            avgScreenTimeHours: last7.length ? getAvgScreenTime(last7) : undefined,
            avgWellbeing: last7.length ? getAvgWellbeing(last7) : undefined,
            lastSelfCheckScore: state.lastSelfCheckResult?.score,
            dailyGoalMinutes: state.dailyGoalMinutes ?? DEFAULT_DAILY_GOAL_MINUTES,
          }
        : undefined;

      const apiPayload = {
        messages: nextMessages
          .filter((m) => m.role === 'user' || m.role === 'assistant')
          .map((m) => ({
            role: m.role,
            content: m.content,
          })),
        context: contextPayload,
      };

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiPayload),
      });

      const data = await res.json();

      if (res.ok && data.reply) {
        if (data.sentiment === 'good' || data.sentiment === 'bad' || data.sentiment === 'neutral') {
          emitMoodVibe(data.sentiment);
        }
        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        const errorContent = data?.error
          ? `⚠️ **Hinweis:** ${data.error}`
          : 'Verbindungsfehler zum KI-Server. Bitte versuche es erneut.';

        const assistantMsg: ChatMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: errorContent,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      }
    } catch (err) {
      console.error('Chat API request failed:', err);
      const fallbackMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content:
          'Verbindungsfehler zur Chat-API (/api/chat). Bitte stelle sicher, dass der Entwicklungsserver läuft und dein `GROQ_API_KEY` in `.env.local` hinterlegt ist.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    const resetList = [
      {
        id: crypto.randomUUID(),
        role: 'assistant' as const,
        content: `Gespräch zurückgesetzt. Wie kann ich dir jetzt bei deinen Social-Media-Gewohnheiten helfen?`,
        timestamp: new Date().toISOString(),
      },
    ];
    setMessages(resetList);
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(resetList));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fade-in flex flex-col space-y-5 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="tag mb-2">{t('assistant.tag')}</div>
          <h1 className="page-title">{t('assistant.title')}</h1>
          <p className="page-subtitle">
            {t('assistant.subtitle')}
          </p>
        </div>
        <button className="btn-secondary self-start sm:self-auto" onClick={handleReset}>
          <RefreshCw size={14} /> {t('assistant.reset')}
        </button>
      </div>

      {/* Personal Context Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShareContext((s) => !s)}
          className="rounded-xl px-4 py-2.5 border text-left flex items-center justify-between gap-4 transition-colors"
          style={{
            backgroundColor: shareContext ? 'var(--accent-soft)' : 'var(--surface)',
            borderColor: shareContext ? 'var(--accent)' : 'var(--border-hairline)',
          }}
        >
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              <Sparkles size={14} style={{ color: 'var(--accent)' }} />
              <span>{t('assistant.contextTitle')}</span>
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              {shareContext ? 'Wochen-Stats aktiv' : 'Anonym'}
            </div>
          </div>
          <div
            className="w-9 h-5 rounded-full p-0.5 transition-colors flex items-center"
            style={{ backgroundColor: shareContext ? 'var(--accent)' : 'var(--border-strong)' }}
          >
            <div
              className="w-4 h-4 rounded-full bg-white shadow transition-transform"
              style={{ transform: shareContext ? 'translateX(16px)' : 'translateX(0)' }}
            />
          </div>
        </button>
      </div>

      {/* Chat Container Card */}
      <div
        className="card flex flex-col p-0 overflow-hidden"
        style={{ minHeight: '440px', height: '520px' }}
      >
        {/* Chat Message List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/40">
          {messages.map((msg) => (
            <MessageBubble key={msg.id} msg={msg} />
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-9 h-9 icon-badge flex-shrink-0">
                <RealisticBotIcon size={22} />
              </div>
              <div
                className="rounded-2xl rounded-tl-xs px-4 py-3 bg-white border"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center gap-1.5 py-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse delay-75" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse delay-150" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Form Bar */}
        <div className="p-3 sm:p-4 bg-white border-t" style={{ borderColor: 'var(--border-hairline)' }}>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              className="input-field flex-1"
              placeholder={t('assistant.placeholder')}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="btn-primary px-4 py-2.5 rounded-xl disabled:opacity-40"
              style={{ borderRadius: '14px' }}
              aria-label="Nachricht senden"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Suggested Questions Chips */}
      <div>
        <div className="text-xs font-bold uppercase tracking-wider mb-2.5" style={{ color: 'var(--ink-secondary)' }}>
          {t('assistant.suggestionsTitle')}
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_QUESTIONS.map((q) => (
            <button
              key={q}
              onClick={() => sendMessage(q)}
              disabled={loading}
              className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white border transition-all text-left shadow-xs hover:border-emerald-400 hover:bg-emerald-50"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink)',
              }}
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
