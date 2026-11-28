import { useState, type ReactElement } from 'react';
import { Users } from 'lucide-react';
import { COMMUNITY_COPY } from '../constants/copy.ts';
import { getAdoptedCardClass } from '../constants/uiStyles.ts';
import type { CommunityAction } from '../types/air.ts';
import { CommunityBriefCard } from './CommunityBriefCard.tsx';
import { AdoptionToggleButton } from './ui/AdoptionToggleButton.tsx';

interface CommunityViewProps {
  city: string;
  actions: CommunityAction[];
  pledgeText: string;
}

/**
 * Neighborhood & Community Actions view featuring organizer commitments
 * and a clipboard-ready community pledge brief.
 */
export function CommunityView({ city, actions, pledgeText }: CommunityViewProps): ReactElement {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const toggleJoin = (id: string): void => {
    setJoinedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <section
      aria-label="Neighborhood and community actions"
      className="mx-auto max-w-6xl px-4 pb-16 sm:px-6"
    >
      <div className="border-b border-slate-200 pb-5">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Neighborhood & Community Actions · {city}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">{COMMUNITY_COPY.subtitle}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        {actions.map((item) => {
          const joined = joinedIds.includes(item.id);
          return (
            <article
              key={item.id}
              className={getAdoptedCardClass(
                joined,
                'flex flex-col justify-between rounded-xl border p-5 transition-colors duration-150'
              )}
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Users className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span>{item.participantsTarget}</span>
                </div>
                <h2 className="mt-2 font-display text-base font-semibold text-slate-900">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.description}</p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-800">Block Impact: </span>
                  {item.neighborhoodImpact}
                </p>
                <div className="mt-4">
                  <AdoptionToggleButton
                    isAdopted={joined}
                    onToggle={() => toggleJoin(item.id)}
                    ariaLabel={joined ? `Leave "${item.title}"` : `Commit to "${item.title}"`}
                    activeLabel="Committed to Organize"
                    inactiveLabel="Commit to This Action"
                    minHeightClass="min-h-[36px]"
                    fullWidth
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <CommunityBriefCard pledgeText={pledgeText} />
    </section>
  );
}
