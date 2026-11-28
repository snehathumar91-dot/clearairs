import React, { useEffect, useRef, useState, type ReactElement } from 'react';
import { Send } from 'lucide-react';
import { ASSISTANT_COPY } from '../constants/copy.ts';
import { BTN_PRIMARY_TEAL, getInputClass } from '../constants/uiStyles.ts';
import type { ChatMessage, HouseholdProfile } from '../types/air.ts';
import { sanitizeInputText } from '../utils/sanitization.ts';
import { AssistantMessageList } from './AssistantMessageList.tsx';
import { DialogShell } from './ui/DialogShell.tsx';

const MAX_QUESTION_CHARS = 800;
const MIN_QUESTION_CHARS = 3;

interface AssistantDrawerProps {
  isOpen: boolean;
  profile: HouseholdProfile;
  messages: ChatMessage[];
  isSending: boolean;
  error: string | null;
  onClose: () => void;
  onSendQuestion: (question: string) => Promise<void>;
}

/**
 * Accessible slide-over conversational drawer grounded in the active household smog context.
 */
export function AssistantDrawer({
  isOpen,
  profile,
  messages,
  isSending,
  error,
  onClose,
  onSendQuestion,
}: AssistantDrawerProps): ReactElement | null {
  const [input, setInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length, isSending]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (isSending) return;
    const trimmed = sanitizeInputText(input, MAX_QUESTION_CHARS);
    if (trimmed.length < MIN_QUESTION_CHARS) {
      setValidationError(ASSISTANT_COPY.shortQuestionError);
      return;
    }
    setValidationError(null);
    setInput('');
    await onSendQuestion(trimmed);
  };

  const hasValidationError = Boolean(validationError);
  const subtitle = `Context: ${profile.city} · AQI ${profile.aqi} · ${profile.householdType}`;

  return (
    <DialogShell
      isOpen={isOpen}
      onClose={onClose}
      titleId="assistant-drawer-title"
      title={ASSISTANT_COPY.title}
      subtitle={subtitle}
      closeLabel={ASSISTANT_COPY.closeAriaLabel}
      variant="drawer"
    >
      <AssistantMessageList
        messages={messages}
        isSending={isSending}
        error={error}
        onSelectStarter={onSendQuestion}
        logEndRef={logEndRef}
      />

      <form onSubmit={handleSubmit} className="border-t border-slate-200 p-4">
        {validationError && (
          <p id="assistant-question-error" role="alert" className="mb-2 text-xs text-rose-700">
            {validationError}
          </p>
        )}
        <div className="flex items-center gap-2">
          <label htmlFor="assistant-question-input" className="sr-only">
            {ASSISTANT_COPY.inputLabel}
          </label>
          <input
            id="assistant-question-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={ASSISTANT_COPY.inputPlaceholder}
            aria-invalid={hasValidationError}
            aria-describedby={hasValidationError ? 'assistant-question-error' : undefined}
            className={`${getInputClass(hasValidationError)} mt-0 flex-1 py-2.5`}
          />
          <button
            type="submit"
            disabled={isSending}
            aria-label={ASSISTANT_COPY.sendAriaLabel}
            className={`${BTN_PRIMARY_TEAL} min-h-[42px] text-sm`}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{ASSISTANT_COPY.sendLabel}</span>
          </button>
        </div>
      </form>
    </DialogShell>
  );
}
