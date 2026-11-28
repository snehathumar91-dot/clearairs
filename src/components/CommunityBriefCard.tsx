import { useState, type ReactElement } from 'react';
import { Check, Copy } from 'lucide-react';
import { CLIPBOARD_RESET_MS, COMMUNITY_COPY } from '../constants/copy.ts';
import { BTN_DARK } from '../constants/uiStyles.ts';

interface CommunityBriefCardProps {
  pledgeText: string;
}

/**
 * Shareable neighborhood brief card with accessible clipboard copy feedback.
 */
export function CommunityBriefCard({ pledgeText }: CommunityBriefCardProps): ReactElement {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(pledgeText);
      setCopied(true);
      setTimeout(() => setCopied(false), CLIPBOARD_RESET_MS);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {COMMUNITY_COPY.briefHeading}
          </h2>
          <p className="mt-1 text-xs text-slate-500">{COMMUNITY_COPY.briefSubtitle}</p>
        </div>

        <button type="button" onClick={handleCopy} className={`${BTN_DARK} px-4 py-2 text-xs`}>
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{COMMUNITY_COPY.copiedCta}</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{COMMUNITY_COPY.copyCta}</span>
            </>
          )}
        </button>
      </div>

      <blockquote className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
        {pledgeText}
      </blockquote>
      <p role="status" aria-live="polite" className="sr-only">
        {copied ? COMMUNITY_COPY.copiedAnnouncement : ''}
      </p>
    </div>
  );
}
