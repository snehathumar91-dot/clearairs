import { useState, type ReactElement } from 'react';
import { AirBriefingHero } from './components/AirBriefingHero.tsx';
import { AssistantDrawer } from './components/AssistantDrawer.tsx';
import { CommunityView } from './components/CommunityView.tsx';
import { DailyPlannerView } from './components/DailyPlannerView.tsx';
import { ImpactLedgerView } from './components/ImpactLedgerView.tsx';
import { IndoorAirView } from './components/IndoorAirView.tsx';
import { TailorPlanModal } from './components/TailorPlanModal.tsx';
import { TopBar } from './components/TopBar.tsx';
import { APP_COPY } from './constants/copy.ts';
import { CITY_PRESETS } from './constants/presets.ts';
import { useClearAirWorkspace, type ClearAirWorkspace } from './hooks/useClearAirWorkspace.ts';
import type { WorkspaceTab } from './types/air.ts';

function renderWorkspaceTab(
  activeTab: WorkspaceTab,
  workspace: ClearAirWorkspace,
  onSelectTab: (tab: WorkspaceTab) => void
): ReactElement {
  switch (activeTab) {
    case 'indoor':
      return (
        <IndoorAirView
          city={workspace.profile.city}
          ventilationWindow={workspace.plan.ventilationWindow}
          hacks={workspace.plan.iaqHacks}
          adoptedIds={workspace.adoptedIds}
          onToggleAdopt={workspace.toggleAdopt}
        />
      );
    case 'impact':
      return (
        <ImpactLedgerView
          swaps={workspace.plan.swaps}
          ledgerItems={workspace.ledgerItems}
          adoptedIds={workspace.adoptedIds}
          impact={workspace.impactSummary}
          onToggleAdopt={workspace.toggleAdopt}
          onAdoptRecommended={workspace.adoptAll}
          onResetAdopted={workspace.clearAdopted}
        />
      );
    case 'community':
      return (
        <CommunityView
          city={workspace.profile.city}
          actions={workspace.plan.communityActions}
          pledgeText={workspace.plan.shareablePledgeText}
        />
      );
    case 'planner':
      return (
        <DailyPlannerView
          profile={workspace.profile}
          routines={workspace.plan.routines}
          swaps={workspace.plan.swaps}
          adoptedIds={workspace.adoptedIds}
          onToggleAdopt={workspace.toggleAdopt}
          onJumpToImpact={() => onSelectTab('impact')}
        />
      );
  }
}

/**
 * Root ClearAir application shell coordinating navigation tabs, workspace state,
 * and accessible modal/drawer dialogs.
 */
export default function App(): ReactElement {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('planner');
  const [isTailorOpen, setIsTailorOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const workspace = useClearAirWorkspace();

  const handleOpenTailor = (): void => {
    workspace.setPlanError(null);
    setIsTailorOpen(true);
  };

  const handleOpenAssistant = (): void => {
    workspace.setChatError(null);
    setIsAssistantOpen(true);
  };

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-white"
      >
        {APP_COPY.skipToContent}
      </a>

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenTailorModal={handleOpenTailor}
      />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <AirBriefingHero
          compact={activeTab !== 'planner'}
          profile={workspace.profile}
          plan={workspace.plan}
          aqiInfo={workspace.aqiClassification}
          impact={workspace.impactSummary}
          presetCities={Object.keys(CITY_PRESETS)}
          onSelectPresetCity={workspace.selectPresetCity}
          onOpenTailorModal={handleOpenTailor}
          onOpenAssistant={handleOpenAssistant}
          onCheckLiveAir={workspace.checkLiveAir}
          liveAirLoading={workspace.liveAirLoading}
          liveAirError={workspace.liveAirError}
          liveAirResult={workspace.liveAirResult}
          onApplyLiveAqi={workspace.applyLiveAqi}
        />
        {renderWorkspaceTab(activeTab, workspace, setActiveTab)}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>{APP_COPY.footerTagline}</span>
          <span className="font-mono-tabular">
            Active plan: {workspace.plan.city} ({workspace.plan.generatedAt})
          </span>
        </div>
      </footer>

      <TailorPlanModal
        isOpen={isTailorOpen}
        initialProfile={workspace.profile}
        isGenerating={workspace.isGeneratingPlan}
        serverError={workspace.planError}
        onClose={() => setIsTailorOpen(false)}
        onSubmit={async (nextProfile) => {
          const ok = await workspace.generatePlan(nextProfile);
          if (ok) setIsTailorOpen(false);
        }}
      />

      <AssistantDrawer
        isOpen={isAssistantOpen}
        profile={workspace.profile}
        messages={workspace.messages}
        isSending={workspace.isSendingChat}
        error={workspace.chatError}
        onClose={() => setIsAssistantOpen(false)}
        onSendQuestion={workspace.sendAssistantQuestion}
      />
    </div>
  );
}
