# ClearAir

ClearAir is a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. It generates low-emission daily routines, practical indoor air quality hacks, sustainable lifestyle alternatives, and neighborhood action briefs tailored to a household's city, current AQI, commute mode, heating fuel, and respiratory sensitivity—while clearly explaining the measurable health and emission impact of every choice.

---

## Problem Overview

Winter thermal inversions trap fine particulate matter (`PM2.5`), nitrogen oxides (`NOx`), and indoor combustion aerosols near ground level. Generic air-quality dashboards rarely translate raw AQI readings into actionable household routines or explain how daily mobility, cooking, and filtration decisions change both personal exposure and neighborhood emissions. ClearAir bridges this gap with real-time exposure math, science-grounded IAQ guides, and server-side Gemini guidance.

---

## Tech Stack

- **Frontend**: React 19, TypeScript (`strict`, `noUnusedLocals`, `noUnusedParameters`), Vite, Tailwind CSS v4, Lucide Icons
- **Backend**: Node.js (`v22+`), Express (`server.ts`, `src/server/routes.ts`, `src/server/middleware.ts`)
- **GenAI Integration**: `@google/genai` (`gemini-4-hydrogen`) executed strictly server-side with structured JSON schemas and Google Search grounding (`googleSearch`)
- **Testing & QA**: Vitest (`vitest run`), React Testing Library, `@testing-library/jest-dom`, `jsdom`, `@vitest/coverage-v8`, ESLint (`--max-warnings 0`), Prettier, GitHub Actions CI

---

## Architecture & Folder Tree

```text
├── server.ts                         # Thin Express + Vite dev/prod entry point
├── index.html                        # Document metadata & typography setup
├── vitest.config.ts                  # Vitest + jsdom + V8 coverage thresholds
├── .eslintrc.cjs                     # Strict ESLint rules (explicit types, no any/!)
├── .prettierrc                       # Formatting configuration
├── .env.example                      # Environment variable template (no secrets)
├── .github/workflows/ci.yml          # Automated typecheck, lint, test & build CI
├── src/
│   ├── App.tsx                       # Root workspace shell & semantic landmarks
│   ├── main.tsx                      # App mount wrapped in ErrorBoundary
│   ├── index.css                     # Tailwind CSS v4 entry & reduced-motion CSS
│   ├── types/
│   │   └── air.ts                    # Shared TypeScript interfaces & strict unions
│   ├── constants/
│   │   ├── aqi.ts                    # EPA breakpoints, AQI thresholds & bounds
│   │   ├── copy.ts                   # Centralized UI copy & timing constants
│   │   ├── options.ts                # Form select options, filters & asset paths
│   │   ├── prompts.ts                # Gemini prompt builders & starter questions
│   │   ├── uiStyles.ts               # Shared accessible Tailwind class constants
│   │   ├── delhiRoutines.ts          # Delhi NCR routine & IAQ hack presets
│   │   ├── delhiPreset.ts            # Delhi NCR preset bundle
│   │   ├── saltLakePreset.ts         # Salt Lake City preset bundle
│   │   ├── milanPreset.ts            # Milan preset bundle
│   │   └── presets.ts                # Preset registry & starter selection helper
│   ├── utils/
│   │   ├── aqiUtils.ts               # AQI risk classification & PM2.5 estimator
│   │   ├── sanitization.ts           # Input sanitization, URL safety & validation
│   │   └── impactCalculator.ts       # Exposure reduction & CO2e ledger math
│   ├── services/
│   │   ├── airApi.ts                 # Timeout-protected JSON fetch client
│   │   └── aiService.ts              # Sanitized AI service with safe fallbacks
│   ├── hooks/
│   │   ├── useAccessibleDialog.ts    # Focus trap, Escape handler & focus restore
│   │   ├── useDebouncedValue.ts      # Debounced filter/search input hook
│   │   ├── useAqiImpact.ts           # Memoized AQI risk & household impact math
│   │   ├── workspaceStorage.ts       # Safe localStorage load/save helpers
│   │   ├── useWorkspaceAiActions.ts  # Deduplicated AI calls & request locks
│   │   └── useClearAirWorkspace.ts   # Composed household workspace state hook
│   ├── server/
│   │   ├── routes.ts                 # Express API routes & sanitized error mapping
│   │   ├── middleware.ts             # Security headers (CSP/DENY), 100kb cap & rate limit
│   │   ├── validators.ts             # Strict runtime type guards & payload parsers
│   │   ├── geminiClient.ts           # Server-side @google/genai orchestration
│   │   ├── planSchema.ts             # Structured JSON responseSchema definition
│   │   ├── planParser.ts             # Enum normalization & bounds clamping
│   │   └── logger.ts                 # Typed server logger utility
│   ├── components/
│   │   ├── ui/                       # Shared accessible UI primitives (DialogShell, etc.)
│   │   ├── ErrorBoundary.tsx         # Graceful render error recovery UI
│   │   ├── TopBar.tsx                # Header navigation & modal trigger
│   │   ├── AirBriefingHero.tsx       # Hero briefing, presets & live air check
│   │   ├── HeroVisualPanel.tsx       # Ventilation window hero card
│   │   ├── CompactAirSummary.tsx     # Compact briefing strip for sub-views
│   │   ├── LiveAirBriefingCard.tsx   # Grounded live AQI card & safe links
│   │   ├── ImpactKpiStrip.tsx        # 4-column polite live KPI metrics
│   │   ├── DailyPlannerView.tsx      # Filterable routine & swap planner
│   │   ├── RoutineCard.tsx           # Individual routine step card
│   │   ├── SwapCard.tsx              # Habit-vs-alternative swap card
│   │   ├── IndoorAirView.tsx         # MERV-13 DIY blueprint & IAQ hacks
│   │   ├── IndoorSpotlightCard.tsx   # Featured MERV-13 engineering card
│   │   ├── IndoorHackCard.tsx        # Individual indoor air hack card
│   │   ├── ImpactLedgerView.tsx      # Swaps & cumulative impact summary
│   │   ├── ImpactSummaryBanner.tsx   # Annual impact & bulk-action banner
│   │   ├── SwapComparisonRow.tsx     # Detailed habit-vs-swap row
│   │   ├── ImpactLedgerTable.tsx     # Interactive choice impact table
│   │   ├── CommunityView.tsx         # Neighborhood actions & brief section
│   │   ├── CommunityBriefCard.tsx    # Clipboard-ready community pledge card
│   │   ├── TailorPlanModal.tsx       # Accessible household customization dialog
│   │   ├── TailorPlanFormFields.tsx  # Validated profile input fields
│   │   ├── SelectField.tsx           # Reusable accessible select control
│   │   ├── AssistantDrawer.tsx       # Contextual Q&A drawer
│   │   └── AssistantMessageList.tsx  # Accessible conversation log
│   ├── test/
│   │   └── setup.ts                  # Vitest + jest-dom + jsdom setup
│   └── __tests__/
│       ├── aqiUtils.test.ts          # AQI math, edge cases & sanitization tests
│       ├── aiService.test.ts         # Mocked AI responses, errors & fallbacks
│       ├── hooks.test.tsx            # Dialog trap, debounce, lock & storage tests
│       ├── App.test.tsx              # Component, heading hierarchy & ARIA tests
│       └── server.test.ts            # Routes, security headers, limits & parser tests
```

---

## Environment Setup

Copy `.env.example` to `.env` for local development and set your Gemini API key:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
```

---

## Running & Testing

| Command                 | Description                                                          |
| :---------------------- | :------------------------------------------------------------------- |
| `npm run dev`           | Start the full-stack Express + Vite dev server on port `3000`        |
| `npm run build`         | Build the production frontend bundle into `dist/`                    |
| `npm start`             | Start the production Express server (`node server.ts`)               |
| `npm run typecheck`     | Run strict TypeScript checking (`tsc --noEmit`)                      |
| `npm run lint`          | Run ESLint with `--max-warnings 0` across `.ts` and `.tsx`           |
| `npm run format:check`  | Verify formatting consistency with Prettier                          |
| `npm test`              | Run all Vitest unit, hook, service, component, and server tests      |
| `npm run test:coverage` | Run Vitest with V8 coverage thresholds (`lines/statements/branches`) |

---

## Key Edge Cases Handled

- **Extreme & Invalid AQI Inputs**: `classifyAqi` and `estimatePm25FromAqi` safely clamp `0`, negative numbers, `NaN`, and severe pollution readings (`> 500`) without breaking UI or math.
- **Physical Filtration Ceiling**: `calculateHouseholdImpact` uses multiplicative diminishing returns capped at `92%` indoor PM2.5 reduction so stacking multiple hacks remains physically realistic.
- **Network Timeouts & Malformed AI Output**: `postJson` enforces an `AbortController` timeout (`25s`), handles unreadable JSON cleanly, and `aiService` supports deterministic local fallbacks.
- **Rapid Duplicate Submissions**: In-flight `useRef` locks prevent double-clicks or rapid form resubmissions from firing duplicate concurrent API requests.
- **Security & Accessibility**: Sanitizes and type-validates user payloads on both client and server (`100kb` body cap, CSP, `X-Frame-Options: DENY`, `nosniff`, per-IP rate limits), filters grounding links to public `http:`/`https:` hosts, traps keyboard focus in dialogs, maintains strict `h1 → h2 → h3` headings on every tab, and links validation errors with `aria-invalid` and `aria-describedby`.
