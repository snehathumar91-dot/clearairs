import type { ReactElement, RefObject } from 'react';
import { Loader2 } from 'lucide-react';
import { ASSISTANT_COPY } from '../constants/copy.ts';
import { STARTER_ASSISTANT_PROMPTS } from '../constants/prompts.ts';
import { FOCUS_RING_TEAL_TIGHT } from '../constants/uiStyles.ts';
import type { ChatMessage } from '../types/air.ts';
import { AlertBanner } from './ui/AlertBanner.tsx';

interface AssistantMessageListProps {
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onSelectStarter: (question: string) => Promise<void>;
  logEndRef: RefObject<HTMLDivElement | null>;
}

/**
 * Scrollable conversation log for the ClearAir assistant with polite live announcements.
 */
export function AssistantMessageList({
  messages,
  isSending,
  error,
  onSelectStarter,
  logEndRef,
}: AssistantMessageListProps): ReactElement {
  return (
    <div
      role="log"
      aria-live="polite"
      aria-busy={isSending}
      className="flex-1 space-y-4 overflow-y-auto p-5"
    >
      {messages.length === 0 && (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-slate-600">{ASSISTANT_COPY.introBody}</p>
          <div className="space-y-2 pt-2">
            <p className="text-xs font-medium text-slate-500">
              {ASSISTANT_COPY.suggestionsHeading}
            </p>
            {STARTER_ASSISTANT_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isSending}
                onClick={() => onSelectStarter(q)}
                className={`block w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/40 ${FOCUS_RING_TEAL_TIGHT}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-xl p-4 text-sm leading-relaxed ${
            msg.role === 'user'
              ? 'ml-8 bg-slate-900 text-white'
              : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800'
          }`}
        >
          <div className="mb-1 flex items-center justify-between gap-2 text-[11px] opacity-80">
            <span>{msg.role === 'user' ? 'You' : 'ClearAir'}</span>
            <span className="font-mono-tabular">{msg.timestamp}</span>
          </div>
          <p className="whitespace-pre-line">{msg.text}</p>
        </div>
      ))}

      {isSending && (
        <div className="mr-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-teal-700" aria-hidden="true" />
          <span>{ASSISTANT_COPY.thinkingLabel}</span>
        </div>
      )}

      {error && <AlertBanner message={error} />}
      <div ref={logEndRef} />
    </div>
  );
}
