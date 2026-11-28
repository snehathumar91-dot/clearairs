/** Shared accessible focus ring utilities. */
export const FOCUS_RING_TEAL =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2';

export const FOCUS_RING_TEAL_TIGHT =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1';

export const FOCUS_RING_DARK =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2';

/** Primary, secondary, and dark action button classes. */
export const BTN_PRIMARY_TEAL = `inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-teal-800 disabled:opacity-60 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL}`;

export const BTN_SECONDARY = `inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL}`;

export const BTN_DARK = `inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 whitespace-nowrap shrink-0 ${FOCUS_RING_DARK}`;

export const BTN_ICON_GHOST = `rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 ${FOCUS_RING_TEAL_TIGHT}`;

/** Shared alert banner surface class. */
export const ALERT_BANNER_CLASS =
  'rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800';

/** Shared form input classes. */
export const INPUT_BASE_CLASS =
  'mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1';

export const INPUT_ERROR_CLASS =
  'mt-1.5 w-full rounded-lg border border-rose-500 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-1';

/** Segmented button group container class. */
export const SEGMENT_GROUP_CLASS =
  'inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white p-1';

/** Returns bordered input class reflecting validation state. */
export function getInputClass(hasError: boolean, extraClass = ''): string {
  const base = hasError ? INPUT_ERROR_CLASS : INPUT_BASE_CLASS;
  return extraClass ? `${base} ${extraClass}` : base;
}

/** Returns card surface class reflecting active adoption status. */
export function getAdoptedCardClass(isAdopted: boolean, extra = ''): string {
  const surface = isAdopted ? 'border-teal-300 bg-teal-50/35' : 'border-slate-200 bg-white';
  return extra ? `${extra} ${surface}` : surface;
}

/** Returns adoption toggle button classes with optional minimum height. */
export function getAdoptionButtonClass(
  isAdopted: boolean,
  minHeightClass = 'min-h-[38px]'
): string {
  const tone = isAdopted
    ? 'bg-teal-700 text-white hover:bg-teal-800'
    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
  return `inline-flex ${minHeightClass} items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL} ${tone}`;
}

/** Returns segmented control button class for teal or dark active tones. */
export function getSegmentButtonClass(
  active: boolean,
  activeTone: 'teal' | 'dark' = 'teal'
): string {
  const base = `rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${FOCUS_RING_TEAL_TIGHT}`;
  if (!active) {
    return `${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;
  }
  return activeTone === 'dark'
    ? `${base} bg-slate-900 text-white`
    : `${base} bg-teal-700 text-white`;
}
