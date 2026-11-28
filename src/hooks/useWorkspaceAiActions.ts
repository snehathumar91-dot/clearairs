import { useCallback, useRef, useState } from 'react';
import { getStarterAdoptedIds } from '../constants/presets.ts';
import { askAssistant, checkLocalAir, generateTailoredPlan } from '../services/aiService.ts';
import type {
  ChatMessage,
  HouseholdProfile,
  ImpactLedgerItem,
  LiveAirCheckResult,
  SmogPlan,
} from '../types/air.ts';
import { sanitizeInputText, sanitizeProfileInput } from '../utils/sanitization.ts';

const MAX_QUESTION_CHARS = 800;
const MIN_QUESTION_CHARS = 3;

export interface WorkspaceAiState {
  isGeneratingPlan: boolean;
  planError: string | null;
  setPlanError: (err: string | null) => void;
  messages: ChatMessage[];
  isSendingChat: boolean;
  chatError: string | null;
  setChatError: (err: string | null) => void;
  liveAirLoading: boolean;
  liveAirError: string | null;
  liveAirResult: LiveAirCheckResult | null;
  clearLiveAirState: () => void;
  generatePlan: (nextProfile: HouseholdProfile) => Promise<boolean>;
  checkLiveAir: () => Promise<void>;
  sendAssistantQuestion: (question: string) => Promise<void>;
}

interface WorkspaceAiArgs {
  profile: HouseholdProfile;
  ledgerItems: ImpactLedgerItem[];
  adoptedIds: string[];
  onApplyGeneratedPlan: (profile: HouseholdProfile, plan: SmogPlan, starterIds: string[]) => void;
}

function buildChatEntry(role: 'user' | 'assistant', text: string, timestamp: string): ChatMessage {
  const prefix = role === 'user' ? 'u' : 'a';
  return { id: `${prefix}-${Date.now()}`, role, text, timestamp };
}

function formatCurrentTimeLabel(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Manages ClearAir AI network calls with duplicate-submission locks and error states.
 */
export function useWorkspaceAiActions(args: WorkspaceAiArgs): WorkspaceAiState {
  const { profile, ledgerItems, adoptedIds, onApplyGeneratedPlan } = args;
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [liveAirLoading, setLiveAirLoading] = useState(false);
  const [liveAirError, setLiveAirError] = useState<string | null>(null);
  const [liveAirResult, setLiveAirResult] = useState<LiveAirCheckResult | null>(null);

  const planInFlightRef = useRef(false);
  const airInFlightRef = useRef(false);
  const chatInFlightRef = useRef(false);

  const clearLiveAirState = useCallback((): void => {
    setLiveAirResult(null);
    setLiveAirError(null);
  }, []);

  const generatePlan = useCallback(
    async (nextProfile: HouseholdProfile): Promise<boolean> => {
      if (planInFlightRef.current) return false;
      planInFlightRef.current = true;
      const safeProfile = sanitizeProfileInput(nextProfile);
      setIsGeneratingPlan(true);
      setPlanError(null);
      try {
        const nextPlan = await generateTailoredPlan(safeProfile);
        onApplyGeneratedPlan(safeProfile, nextPlan, getStarterAdoptedIds(nextPlan));
        setLiveAirResult(null);
        return true;
      } catch (err) {
        setPlanError(err instanceof Error ? err.message : 'Unable to generate AI plan right now.');
        return false;
      } finally {
        planInFlightRef.current = false;
        setIsGeneratingPlan(false);
      }
    },
    [onApplyGeneratedPlan]
  );

  const checkLiveAir = useCallback(async (): Promise<void> => {
    if (airInFlightRef.current) return;
    airInFlightRef.current = true;
    setLiveAirLoading(true);
    setLiveAirError(null);
    try {
      const result = await checkLocalAir(profile.city);
      setLiveAirResult(result);
    } catch (err) {
      setLiveAirError(err instanceof Error ? err.message : 'Unable to check live local air.');
    } finally {
      airInFlightRef.current = false;
      setLiveAirLoading(false);
    }
  }, [profile.city]);

  const sendAssistantQuestion = useCallback(
    async (question: string): Promise<void> => {
      const cleanQuestion = sanitizeInputText(question, MAX_QUESTION_CHARS);
      if (cleanQuestion.length < MIN_QUESTION_CHARS || chatInFlightRef.current) return;
      chatInFlightRef.current = true;
      const nowLabel = formatCurrentTimeLabel();
      setMessages((prev) => [...prev, buildChatEntry('user', cleanQuestion, nowLabel)]);
      setIsSendingChat(true);
      setChatError(null);
      try {
        const adoptedTitles = ledgerItems
          .filter((item) => adoptedIds.includes(item.id))
          .map((item) => item.title);
        const answer = await askAssistant(cleanQuestion, profile, adoptedTitles);
        setMessages((prev) => [...prev, buildChatEntry('assistant', answer, nowLabel)]);
      } catch (err) {
        setChatError(err instanceof Error ? err.message : 'Assistant request failed.');
      } finally {
        chatInFlightRef.current = false;
        setIsSendingChat(false);
      }
    },
    [adoptedIds, ledgerItems, profile]
  );

  return {
    isGeneratingPlan,
    planError,
    setPlanError,
    messages,
    isSendingChat,
    chatError,
    setChatError,
    liveAirLoading,
    liveAirError,
    liveAirResult,
    clearLiveAirState,
    generatePlan,
    checkLiveAir,
    sendAssistantQuestion,
  };
}
