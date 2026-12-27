import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import {
  assistantSuggestions,
  parseSafeUrls,
  validateAssistantMessage,
} from '../utils/portfolioLogic';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface AIAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function RenderedMessageText({ text }: { text: string }) {
  const parts = parseSafeUrls(text);
  return (
    <>
      {parts.map((part, idx) =>
        part.type === 'link' ? (
          <a
            key={`${part.value}-${idx}`}
            href={part.value}
            target="_blank"
            rel="noreferrer"
            className="text-[#2dd4bf] underline underline-offset-2 hover:text-[#5eead4] break-all"
          >
            {part.value}
          </a>
        ) : (
          <span key={idx}>{part.value}</span>
        ),
      )}
    </>
  );
}

export function AIAssistant({ open, onOpenChange }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Ask about Arpit’s projects, architecture decisions, stack, education, resume, or contact details. Answers are grounded strictly in verified portfolio data.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [responseMode, setResponseMode] = useState<'local' | 'gemini' | 'fallback' | null>(
    null,
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => inputRef.current?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (rawText: string) => {
    const validated = validateAssistantMessage(rawText);
    if (!validated.ok) {
      setErrorText(validated.error);
      return;
    }

    setErrorText(null);
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: 'user', text: validated.message },
    ]);
    setInput('');
    setLoading(true);

    let res: Response;
    try {
      res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: validated.message }),
      });
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `net-${Date.now()}`,
          role: 'assistant',
          text: 'Network error: could not reach the assistant endpoint (/api/chat). Check your connection and try again, or browse the projects and contact links directly on this page.',
        },
      ]);
      setLoading(false);
      return;
    }

    try {
      const rawBody = await res.text();
      let payload: {
        response?: unknown;
        error?: unknown;
        mode?: unknown;
      } | null = null;
      let isValidJson = false;

      if (rawBody.trim()) {
        try {
          const parsed: unknown = JSON.parse(rawBody);
          if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) {
            payload = parsed as { response?: unknown; error?: unknown; mode?: unknown };
            isValidJson = true;
          }
        } catch {
          isValidJson = false;
        }
      }

      if (!res.ok) {
        const serverError =
          isValidJson && typeof payload?.error === 'string' && payload.error.trim()
            ? payload.error.trim()
            : null;
        const message = serverError
          ? `Assistant error (HTTP ${res.status}): ${serverError}`
          : !isValidJson
            ? `Assistant endpoint returned HTTP ${res.status} with an invalid (non-JSON) response. The /api/chat route may be unavailable or misconfigured.`
            : `Assistant endpoint returned HTTP ${res.status}. Please try again shortly.`;

        setMessages((prev) => [
          ...prev,
          {
            id: `http-${Date.now()}`,
            role: 'assistant',
            text: message,
          },
        ]);
        return;
      }

      if (!isValidJson || !payload) {
        setMessages((prev) => [
          ...prev,
          {
            id: `json-${Date.now()}`,
            role: 'assistant',
            text: `Invalid JSON response received from the assistant endpoint (/api/chat, HTTP ${res.status}).`,
          },
        ]);
        return;
      }

      if (
        payload.mode === 'local' ||
        payload.mode === 'gemini' ||
        payload.mode === 'fallback'
      ) {
        setResponseMode(payload.mode);
      }

      if (typeof payload.response !== 'string' || !payload.response.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: `shape-${Date.now()}`,
            role: 'assistant',
            text: 'The assistant endpoint returned an unexpected JSON payload without a response message.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `asst-${Date.now()}`,
          role: 'assistant',
          text: payload.response as string,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `read-${Date.now()}`,
          role: 'assistant',
          text: `Failed to read the response from the assistant endpoint (/api/chat, HTTP ${res.status}).`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    void sendMessage(input);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={open}
        aria-controls="portfolio-assistant-dialog"
        className="fixed top-[4.2rem] right-4 z-30 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#263242] bg-[#0b0f14]/94 px-3.5 py-1.5 text-xs font-medium text-[#f2f5f8] shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-colors duration-150 hover:border-[#2dd4bf] hover:bg-[#121923] sm:top-auto sm:right-5 sm:bottom-5 sm:z-40 sm:min-h-[44px] sm:gap-2 sm:px-4 sm:py-2 sm:text-sm"
      >
        <MessageSquare className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
        <span className="whitespace-nowrap">Assistant</span>
      </button>

      {open && (
        <div
          id="portfolio-assistant-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio Assistant"
          className="fixed inset-0 z-50 flex items-end justify-end sm:items-center sm:p-6"
        >
          <div
            className="fixed inset-0 bg-[#05070a]/78"
            onClick={() => {
              onOpenChange(false);
              triggerRef.current?.focus();
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-[82vh] w-full flex-col overflow-hidden rounded-t-xl border border-[#263242] bg-[#0b0f14] shadow-2xl sm:h-[580px] sm:max-w-md sm:rounded-xl">
            <div className="flex items-center justify-between border-b border-[#1a222e] px-5 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#f2f5f8]">
                  Portfolio Assistant
                </h2>
                <p className="text-xs text-[#687484]">
                  {responseMode === 'gemini'
                    ? 'Powered by Gemini · grounded in verified data'
                    : 'Grounded in verified portfolio & GitHub facts'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close portfolio assistant"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#1a222e] text-[#9aa6b5] transition-colors hover:border-[#2dd4bf]/60 hover:text-[#f2f5f8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="flex-1 space-y-4 overflow-y-auto px-5 py-5"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-relaxed ${
                      message.role === 'user'
                        ? 'bg-[#2dd4bf] font-medium text-[#05070a]'
                        : 'border border-[#1a222e] bg-[#070a0f] text-[#cbd5e1]'
                    }`}
                  >
                    <RenderedMessageText text={message.text} />
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-lg border border-[#1a222e] bg-[#070a0f] px-4 py-3 text-sm text-[#687484]">
                    Checking portfolio records…
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {messages.length <= 2 && (
              <div className="flex flex-wrap gap-2 border-t border-[#1a222e] px-5 py-3">
                {assistantSuggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-md border border-[#1a222e] bg-[#070a0f] px-2.5 py-1.5 text-xs text-[#cbd5e1] transition-colors hover:border-[#2dd4bf]/50 hover:text-[#2dd4bf] disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="border-t border-[#1a222e] bg-[#070a0f] p-4"
            >
              {errorText && (
                <p role="alert" className="mb-2 text-xs text-[#f87171]">
                  {errorText}
                </p>
              )}
              <div className="flex items-center gap-2">
                <label htmlFor="assistant-question-input" className="sr-only">
                  Ask a question about Arpit Tagade
                </label>
                <input
                  ref={inputRef}
                  id="assistant-question-input"
                  type="text"
                  maxLength={500}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (errorText) setErrorText(null);
                  }}
                  placeholder="Ask about Neosis, stack, or contact…"
                  className="h-10 flex-1 rounded-md border border-[#1a222e] bg-[#0b0f14] px-3 text-sm text-[#f2f5f8] placeholder:text-[#687484] focus:border-[#2dd4bf] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Send question"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#2dd4bf] text-[#05070a] transition-colors hover:bg-[#5eead4] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
