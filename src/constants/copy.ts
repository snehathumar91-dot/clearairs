/** Shared timing constants (milliseconds). */
export const SEARCH_DEBOUNCE_MS = 120;
export const CLIPBOARD_RESET_MS = 2000;
export const DEFAULT_API_TIMEOUT_MS = 25_000;
export const DEFAULT_FALLBACK_AQI = 180;

/** Shared application shell copy. */
export const APP_COPY = {
  brandName: 'ClearAir',
  skipToContent: 'Skip to main content',
  tailorCta: 'Tailor My Plan',
  footerTagline: 'ClearAir · Winter Smog & Low-Emission Family Guidance',
} as const;

/** Error boundary fallback copy. */
export const ERROR_BOUNDARY_COPY = {
  heading: 'Something went wrong',
  body: 'ClearAir encountered an unexpected rendering error. Reload the page to restore your saved household plan.',
  reloadAction: 'Reload Application',
} as const;

/** Hero briefing copy. */
export const HERO_COPY = {
  headline: 'Navigate winter smog with measurable daily choices.',
  heroImgAlt:
    'Bright winter living room with an air purifier and indoor plants beside tall windows',
  heroFallbackLabel: 'Protected Winter Indoor Microclimate',
  askAssistantCta: 'Ask ClearAir Assistant',
  editProfileCta: 'Edit Household Profile',
  checkAirIdle: 'Check Live Local Air',
  checkAirBusy: 'Checking Local Air...',
} as const;

/** Daily planner view copy. */
export const PLANNER_COPY = {
  heading: 'Low-Emission Daily Routine',
  searchPlaceholder: 'Search routines or impact...',
  searchLabel: 'Search daily routine steps',
  emptyTitle: 'No routine steps match your filter.',
  emptySubtitle: 'Clear your search query or switch back to All times of day.',
  resetFiltersCta: 'Reset Routine Filters',
  swapsHeading: 'High-Leverage Lifestyle Swaps',
  swapsSubtitle: 'Comparing everyday winter habits against lower-emission alternatives.',
  jumpToImpactCta: 'Open Full Impact Ledger',
} as const;

/** Indoor Air Engineering view copy. */
export const INDOOR_COPY = {
  badgeLabel: 'Indoor Air Engineering',
  blueprintImgAlt:
    'DIY Corsi-Rosenthal air purifier cube built from pleated MERV-13 filters and a box fan',
  blueprintFallbackLabel: 'MERV-13 Cube Filtration Blueprint',
  heading: 'Build a High-Flow MERV-13 Room Scrubber & Seal Thermal Leaks',
  description:
    'During winter thermal inversions, up to 65% of outdoor PM2.5 infiltrates through window sashes, door sills, and kitchen vents. Combining basic weatherstripping with a four-sided MERV-13 filter cube cleans a 400 sq ft living room every 12 minutes at a fraction of proprietary HEPA cartridge costs.',
  hacksHeading: 'Tailored Indoor Air Quality Hacks',
  hacksSubtitle:
    'Toggle any household hack to simulate its cumulative drop in indoor PM2.5 concentration.',
  showAllCta: 'Show All Hacks',
} as const;

/** Impact Ledger view copy. */
export const IMPACT_COPY = {
  heading: 'Choice Impact & Sustainable Alternatives',
  description:
    "Every daily habit alters two things at once: your family's immediate fine-particulate (PM2.5) inhalation indoors and the primary emissions released into your neighborhood's winter inversion layer.",
  adoptAllCta: 'Adopt All High-Impact Choices',
  clearCta: 'Clear Selections',
  swapsHeading: 'Sustainable Lifestyle Alternatives',
  tableHeading: 'Complete Choice Impact Ledger',
  tableSubtitle: "Toggle any row to include or exclude it from your household's live projection.",
} as const;

/** Community Actions view copy. */
export const COMMUNITY_COPY = {
  subtitle:
    'Winter smog pools across blocks, school gates, and apartment courtyards. Coordinating a handful of neighbors multiplies air-quality gains beyond any single household.',
  briefHeading: 'Shareable Neighborhood & School Group Brief',
  briefSubtitle:
    'Copy this ready-to-send summary for your apartment group, PTA chat, or block association.',
  copyCta: 'Copy Community Brief',
  copiedCta: 'Copied to Clipboard',
  copiedAnnouncement: 'Community brief copied to clipboard.',
} as const;

/** Assistant drawer copy. */
export const ASSISTANT_COPY = {
  title: 'ClearAir Winter Assistant',
  closeAriaLabel: 'Close ClearAir assistant',
  introBody:
    'Ask any practical question about winter smog, safe outdoor timing, indoor air filtration, or lower-emission swaps for your household. Every answer explains both what to do and its direct measurable impact.',
  suggestionsHeading: 'Suggested questions',
  thinkingLabel: 'Analyzing local air impact and household options...',
  inputLabel: 'Ask a winter smog question',
  inputPlaceholder: 'Ask about masks, vents, commute swaps...',
  sendAriaLabel: 'Send question',
  sendLabel: 'Ask',
  shortQuestionError: 'Enter at least 3 characters to ask the assistant.',
} as const;

/** Tailor modal copy. */
export const TAILOR_MODAL_COPY = {
  title: 'Tailor Your Household Smog Plan',
  subtitle:
    'ClearAir generates a custom routine, indoor filtration guide, and impact ledger for your location and lifestyle.',
  closeAriaLabel: 'Close tailor plan dialog',
  cancelCta: 'Cancel',
  submitIdle: 'Generate Tailored Plan',
  submitBusy: 'Generating AI Plan...',
} as const;
