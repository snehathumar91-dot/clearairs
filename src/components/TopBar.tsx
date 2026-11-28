import type { ReactElement } from 'react';
import { APP_COPY } from '../constants/copy.ts';
import { WORKSPACE_NAV_ITEMS } from '../constants/options.ts';
import { BTN_PRIMARY_TEAL, FOCUS_RING_TEAL, FOCUS_RING_TEAL_TIGHT } from '../constants/uiStyles.ts';
import type { WorkspaceTab } from '../types/air.ts';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenTailorModal: () => void;
}

function getNavLinkClass(isActive: boolean, mobile = false): string {
  const underlineOffset = mobile ? 'underline-offset-4' : 'underline-offset-8';
  const base = mobile
    ? `min-h-[36px] rounded px-1 text-xs font-medium whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL_TIGHT}`
    : `relative rounded py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL}`;

  if (isActive) {
    return `${base} text-teal-800 underline decoration-teal-700 decoration-2 ${underlineOffset}`;
  }
  return mobile ? `${base} text-slate-600` : `${base} text-slate-600 hover:text-slate-900`;
}

/**
 * Primary application header with brand link, section navigation, and plan tailoring trigger.
 */
export function TopBar({ activeTab, onSelectTab, onOpenTailorModal }: TopBarProps): ReactElement {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('planner');
          }}
          className={`font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 rounded ${FOCUS_RING_TEAL}`}
        >
          {APP_COPY.brandName}
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7">
          {WORKSPACE_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={activeTab === item.id ? 'page' : undefined}
              className={getNavLinkClass(activeTab === item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenTailorModal}
            className={`${BTN_PRIMARY_TEAL} text-sm`}
          >
            {APP_COPY.tailorCta}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile sections"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2"
      >
        {WORKSPACE_NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={activeTab === item.id ? 'page' : undefined}
            className={getNavLinkClass(activeTab === item.id, true)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
