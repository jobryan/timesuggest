export type TimeSuggestOptions = {
  /** Reference "now" for relative expressions. Defaults to `new Date()`. */
  now?: Date;
  /** Minimum future offset in ms when snapping past times forward. Default 60000. */
  future_offset_ms?: number;
  /** Clock used when a date is known but time is omitted. Default { hours: 8, minutes: 0 }. */
  default_time?: {
    hours: number;
    minutes: number;
  };
};

export type TimeSuggestion = {
  /** Human-readable left label, e.g. "at 8:00 am", "tomorrow", "in 2 hours". */
  formatted: string;
  /** Resolved Date in local timezone. */
  date: Date;
  /** Uppercase compact side title for dual-label UIs. */
  sideTitle: string;
  /** Relative confidence score (higher is better). */
  confidence: number;
  timezoneConverted: boolean;
};

/**
 * Parse a natural-language query into ranked date/time suggestions.
 *
 * @example
 * ```js
 * import { suggest } from 'timesuggest'
 * suggest('8a')           // → tomorrow 8:00 AM (if 8am already passed)
 * suggest('thur 9')       // → next Thursday 9:00 AM (+ later Thursdays)
 * suggest('in two hours') // → now + 2h
 * ```
 */
export function suggest(query: string, opts?: TimeSuggestOptions): TimeSuggestion[];

/** Tokenize input the same way the suggest pipeline does. */
export function split(input: string): string[];

/** Normalize typos / phrases before tokenization. */
export function normalizeQuery(raw: string): string;

/** Expand compact times like 830 → ["8", ":", "30"]. */
export function expandCompactTime(tokens: string[]): string[];

/** Format a Date as an uppercase side title for dual-label rows. */
export function formatSideTitle(date: Date): string;

export function parseTimeFields(
  fields: {
    hours?: number | null;
    minutes?: number | null;
    ampm?: string | null;
    hourLength?: number | null;
    daylight?: string | null;
  },
  opts?: TimeSuggestOptions
): { hours: number; minutes: number };

export function adjustHoursForAMPM(hours: number, ampm: string): number;

/** Weekday abbreviation → day-of-week (0=Sun … 6=Sat). */
export const DAY_ABBREV: Record<string, number>;

declare const api: {
  suggest: typeof suggest;
  split: typeof split;
  normalizeQuery: typeof normalizeQuery;
  expandCompactTime: typeof expandCompactTime;
  formatSideTitle: typeof formatSideTitle;
  parseTimeFields: typeof parseTimeFields;
  adjustHoursForAMPM: typeof adjustHoursForAMPM;
  DAY_ABBREV: typeof DAY_ABBREV;
};

export default api;
