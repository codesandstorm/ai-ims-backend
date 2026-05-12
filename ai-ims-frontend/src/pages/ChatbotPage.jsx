import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Bot, Send, Trash2, Copy, Check, RefreshCw, Sparkles,
  MessageSquare, AlertCircle, Zap, Activity, DollarSign,
} from 'lucide-react';
import { useInventoryContext } from '../hooks/useInventoryContext';
import { sendMessage, addMessage, createConversation } from '../services/chatbotService';
import { getMockResponse } from '../services/mockChatService';

// ─── Constants ────────────────────────────────────────────────────────
const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Hello! I'm your **AI Inventory Assistant**. I have access to your live warehouse data.\n\nAsk me anything about stock levels, reorder needs, deadstock, or financial risk — or tap a quick action below.",
  timestamp: new Date().toISOString(),
};

const QUICK_ACTIONS = [
  { label: 'Warehouse health check', icon: Activity },
  { label: 'Show low stock items', icon: AlertCircle },
  { label: 'Deadstock analysis', icon: Sparkles },
  { label: 'What needs reordering?', icon: Zap },
  { label: 'Financial risk report', icon: DollarSign },
  { label: 'Recent activity', icon: MessageSquare },
];

const MAX_CHARS = 500;

// ─── Markdown-lite renderer ──────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split('\n');
  const elements = [];
  let tableLines = [];
  let inTable = false;

  const flushTable = () => {
    if (tableLines.length < 2) {
      tableLines.forEach((tl, i) =>
        elements.push(
          <p key={`tl-${elements.length}-${i}`} className="text-sm text-surface-200/80 leading-relaxed">
            {formatInline(tl)}
          </p>
        )
      );
    } else {
      const headerCells = tableLines[0].split('|').map(c => c.trim()).filter(Boolean);
      const dataRows = tableLines.slice(2).map(r => r.split('|').map(c => c.trim()).filter(Boolean));
      elements.push(
        <div key={`tbl-${elements.length}`} className="overflow-x-auto my-2 rounded-lg border border-white/[0.06]">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="bg-white/[0.04]">
                {headerCells.map((h, i) => (
                  <th key={i} className="px-3 py-2 text-left font-semibold text-surface-200/70 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dataRows.map((row, ri) => (
                <tr key={ri} className="border-t border-white/[0.04] hover:bg-white/[0.02]">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-1.5 text-surface-200/60 whitespace-nowrap">{formatInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    tableLines = [];
    inTable = false;
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) { inTable = true; tableLines.push(trimmed); return; }
    if (inTable) flushTable();
    if (!trimmed) { elements.push(<div key={`sp-${idx}`} className="h-2" />); return; }
    if (trimmed.startsWith('### ')) { elements.push(<h4 key={idx} className="text-sm font-bold text-white mt-3 mb-1">{formatInline(trimmed.slice(4))}</h4>); return; }
    if (trimmed.startsWith('## '))  { elements.push(<h3 key={idx} className="text-[15px] font-bold text-white mt-3 mb-1">{formatInline(trimmed.slice(3))}</h3>); return; }
    if (trimmed.startsWith('# '))   { elements.push(<h2 key={idx} className="text-base font-bold text-white mt-3 mb-1">{formatInline(trimmed.slice(2))}</h2>); return; }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={idx} className="flex gap-2 ml-1 my-0.5">
          <span className="text-brand-400 mt-1.5 shrink-0 text-[6px]">●</span>
          <span className="text-sm text-surface-200/80 leading-relaxed">{formatInline(trimmed.slice(2))}</span>
        </div>
      );
      return;
    }
    const numMatch = trimmed.match(/^(\d+)\.\s+(.+)/);
    if (numMatch) {
      elements.push(
        <div key={idx} className="flex gap-2 ml-1 my-0.5">
          <span className="text-brand-400 text-xs font-semibold shrink-0 w-4 mt-0.5">{numMatch[1]}.</span>
          <span className="text-sm text-surface-200/80 leading-relaxed">{formatInline(numMatch[2])}</span>
        </div>
      );
      return;
    }
    elements.push(<p key={idx} className="text-sm text-surface-200/80 leading-relaxed">{formatInline(trimmed)}</p>);
  });
  if (inTable) flushTable();
  return elements;
}

function formatInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**'))
      return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`'))
      return <code key={i} className="px-1.5 py-0.5 rounded bg-white/[0.06] text-brand-300 text-xs font-mono">{part.slice(1, -1)}</code>;
    return part;
  });
}

// ─── Typing Indicator ────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 animate-fade-in">
      <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-brand-500/10 border border-brand-500/20 shrink-0">
        <Bot className="w-4 h-4 text-brand-400" />
      </div>
      <div className="bg-[#1E2538]/80 border border-white/[0.06] rounded-2xl rounded-bl-md px-5 py-3.5">
        <div className="flex gap-1.5 items-center">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

// ─── Message Bubble ──────────────────────────────────────────────────
function MessageBubble({ message }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isError = message.isError;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const time = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  if (isUser) {
    return (
      <div className="flex justify-end animate-slide-up">
        <div className="max-w-[75%] sm:max-w-[65%]">
          <div className="gradient-brand rounded-2xl rounded-br-md px-4 py-3 shadow-lg shadow-brand-500/10">
            <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">{message.content}</p>
          </div>
          {time && <p className="text-[10px] text-surface-200/30 text-right mt-1 mr-1">{time}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-end gap-3 animate-slide-up">
      <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-brand-500/10 border border-brand-500/20 shrink-0 self-start mt-1">
        <Bot className="w-4 h-4 text-brand-400" />
      </div>
      <div className="max-w-[75%] sm:max-w-[70%] min-w-0">
        <div className={`rounded-2xl rounded-bl-md px-4 py-3 border ${isError ? 'bg-red-500/10 border-red-500/20' : 'bg-[#1E2538]/80 border-white/[0.06]'}`}>
          {isError ? (
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{message.content}</p>
            </div>
          ) : (
            <div className="space-y-0.5">{renderMarkdown(message.content)}</div>
          )}
        </div>
        <div className="flex items-center gap-2 mt-1 ml-1">
          {time && <p className="text-[10px] text-surface-200/30">{time}</p>}
          {!isError && (
            <button onClick={handleCopy} className="p-1 rounded-md hover:bg-white/[0.06] transition-colors group cursor-pointer" title="Copy message">
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-surface-200/30 group-hover:text-surface-200/60" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Page Component ─────────────────────────────────────────────
export default function ChatbotPage() {
  const [messages, setMessages] = useState([{ ...WELCOME_MESSAGE }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationHistory, setConversationHistory] = useState(createConversation());
  const [showQuickActions, setShowQuickActions] = useState(true);
  const [aiMode, setAiMode] = useState('connected'); // 'connected' | 'demo'

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const { loading: dataLoading, refresh, buildSystemPrompt } = useInventoryContext();

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);
  useEffect(() => { refresh(true); }, []);
  useEffect(() => {
    const el = textareaRef.current;
    if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 128) + 'px'; }
  }, [input]);

  const handleSend = useCallback(
    async (text) => {
      const messageText = (text || input).trim();
      if (!messageText || isTyping) return;

      setInput('');
      setShowQuickActions(false);

      const userMsg = { role: 'user', content: messageText, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, userMsg]);

      const updatedHistory = addMessage(conversationHistory, 'user', messageText);
      setConversationHistory(updatedHistory);
      setIsTyping(true);

      let responseText = '';
      let usedMock = false;

      try {
        const freshData = await refresh();
        const systemPrompt = buildSystemPrompt(freshData);
        responseText = await sendMessage(updatedHistory, systemPrompt);
      } catch (err) {
        console.warn('Anthropic API unavailable, using mock fallback:', err.message);
        try {
          responseText = await getMockResponse(messageText);
          usedMock = true;
        } catch {
          responseText = "I'm having trouble processing your request right now. Please try again in a moment.";
          usedMock = true;
        }
      }

      setAiMode(usedMock ? 'demo' : 'connected');

      const assistantMsg = {
        role: 'assistant',
        content: responseText,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);
      setConversationHistory(prev => addMessage(prev, 'assistant', responseText));
      setIsTyping(false);
    },
    [input, isTyping, conversationHistory, refresh, buildSystemPrompt]
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleClearChat = () => {
    setMessages([{ ...WELCOME_MESSAGE, timestamp: new Date().toISOString() }]);
    setConversationHistory(createConversation());
    setShowQuickActions(true);
    setInput('');
    setAiMode('connected');
  };

  const charCount = input.length;
  const isOverLimit = charCount > MAX_CHARS;

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] -m-4 sm:-m-6 animate-fade-in">
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-white/[0.06] bg-[#0F1117]/80 backdrop-blur-xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20">
            <Bot className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h1 className="text-[14px] font-semibold text-white flex items-center gap-2">
              AI Inventory Assistant
              {aiMode === 'connected' ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AI Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Demo Mode
                </span>
              )}
            </h1>
            <p className="text-[11px] text-surface-200/40">
              {aiMode === 'connected' ? 'Powered by Claude · Live warehouse data' : 'Using smart mock data · AI service offline'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {dataLoading && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-500/5 border border-brand-500/10">
              <RefreshCw className="w-3 h-3 text-brand-400 animate-spin" />
              <span className="text-[10px] text-brand-400 font-medium">Refreshing data…</span>
            </div>
          )}
          <button
            onClick={handleClearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-surface-200/50 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
            title="Clear chat"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </div>
      </div>

      {/* ── Messages Area ──────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5" id="chatbot-messages">
        {messages.map((msg, idx) => (
          <MessageBubble key={idx} message={msg} />
        ))}

        {showQuickActions && !isTyping && (
          <div className="flex flex-wrap gap-2 animate-fade-in ml-11">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                onClick={() => handleSend(action.label)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-white/[0.03] text-surface-200/60 border border-white/[0.06] hover:bg-brand-500/10 hover:text-brand-400 hover:border-brand-500/20 transition-all cursor-pointer group"
              >
                <action.icon className="w-3.5 h-3.5 text-surface-200/30 group-hover:text-brand-400 transition-colors" />
                {action.label}
              </button>
            ))}
          </div>
        )}

        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input Bar ──────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-white/[0.06] bg-[#0F1117]/80 backdrop-blur-xl p-3 sm:p-4">
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about inventory, reorders, deadstock..."
              rows={1}
              className={`w-full resize-none rounded-xl bg-white/[0.04] border px-4 py-3 pr-12 text-sm text-white placeholder:text-surface-200/30 focus:outline-none focus:ring-2 transition-all ${
                isOverLimit ? 'border-red-500/40 focus:ring-red-500/30' : 'border-white/[0.06] focus:ring-brand-500/30 focus:border-brand-500/30'
              }`}
              disabled={isTyping}
            />
            <div className="absolute right-3 bottom-2.5 flex items-center gap-1">
              <span className={`text-[10px] font-mono ${isOverLimit ? 'text-red-400' : charCount > MAX_CHARS * 0.8 ? 'text-amber-400/60' : 'text-surface-200/20'}`}>
                {charCount}/{MAX_CHARS}
              </span>
            </div>
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping || isOverLimit}
            className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all shrink-0 cursor-pointer ${
              input.trim() && !isTyping && !isOverLimit
                ? 'gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 hover:scale-105'
                : 'bg-white/[0.04] border border-white/[0.06] text-surface-200/20 cursor-not-allowed'
            }`}
          >
            <Send className={`w-4 h-4 ${input.trim() && !isTyping && !isOverLimit ? 'text-white' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
