/**
 * Natural-language date/time fixtures for Remind Me / Send Later typeahead.
 * Reference "now": Thursday, 2026-07-09 15:00:00 America/Los_Angeles (PDT, UTC-7).
 *
 * expect: component checks against the first parsed Date (local).
 *   y, mo (0-11), d, h, mi — omit any field to skip
 *   dow — day of week 0=Sun..6=Sat
 *   approxMs — allow |actual-expected| <= approxMs when expectedMs is set
 *   expectedMs — absolute epoch for relative checks (optional)
 *   anyValid — pass if library returns any valid Date
 */
export const REF_ISO = "2026-07-09T15:00:00.000-07:00";

/** @type {Array<{id:string, category:string, input:string, example?:string, expect:object, notes?:string}>} */
export const FIXTURES = [
  // ── Compact clock (Superhuman-critical) ──────────────────────────
  { id: "c01", category: "compact-clock", input: "8a", example: "8a → 8:00 AM next", expect: { h: 8, mi: 0 } },
  { id: "c02", category: "compact-clock", input: "8am", example: "8am → 8:00 AM", expect: { h: 8, mi: 0 } },
  { id: "c03", category: "compact-clock", input: "8 a", example: "8 a → 8:00 AM", expect: { h: 8, mi: 0 } },
  { id: "c04", category: "compact-clock", input: "8p", example: "8p → 8:00 PM", expect: { h: 20, mi: 0 } },
  { id: "c05", category: "compact-clock", input: "8pm", example: "8pm → 8:00 PM", expect: { h: 20, mi: 0 } },
  { id: "c06", category: "compact-clock", input: "8:30a", example: "8:30a → 8:30 AM", expect: { h: 8, mi: 30 } },
  { id: "c07", category: "compact-clock", input: "8:30am", example: "8:30am", expect: { h: 8, mi: 30 } },
  { id: "c08", category: "compact-clock", input: "8:30p", example: "8:30p → 8:30 PM", expect: { h: 20, mi: 30 } },
  { id: "c09", category: "compact-clock", input: "830", example: "830 → 8:30 AM/PM", expect: { h: 8, mi: 30 } },
  { id: "c10", category: "compact-clock", input: "830a", example: "830a → 8:30 AM", expect: { h: 8, mi: 30 } },
  { id: "c11", category: "compact-clock", input: "830p", example: "830p → 8:30 PM", expect: { h: 20, mi: 30 } },
  { id: "c12", category: "compact-clock", input: "0830", example: "0830 → 8:30", expect: { h: 8, mi: 30 } },
  { id: "c13", category: "compact-clock", input: "9", example: "9 → 9:00 AM (SH default)", expect: { h: 9, mi: 0 } },
  { id: "c14", category: "compact-clock", input: "3", example: "3 → 3:00 PM (SH hour<8 → +12)", expect: { h: 15, mi: 0 } },
  { id: "c15", category: "compact-clock", input: "12", example: "12 → noon-ish", expect: { h: 12, mi: 0 } },
  { id: "c16", category: "compact-clock", input: "15", example: "15 → 3:00 PM 24h", expect: { h: 15, mi: 0 } },
  { id: "c17", category: "compact-clock", input: "930pm", example: "930pm → 9:30 PM", expect: { h: 21, mi: 30 } },
  { id: "c18", category: "compact-clock", input: "11:45", example: "11:45 → 11:45 AM/PM", expect: { h: 11, mi: 45 } },
  { id: "c19", category: "compact-clock", input: "at 9", example: "at 9 → 9:00", expect: { h: 9, mi: 0 } },
  { id: "c20", category: "compact-clock", input: "at 9am", example: "at 9am", expect: { h: 9, mi: 0 } },

  // ── Casual / named times ─────────────────────────────────────────
  { id: "n01", category: "named-time", input: "noon", example: "noon → 12:00", expect: { h: 12, mi: 0 } },
  { id: "n02", category: "named-time", input: "midnight", example: "midnight → 00:00", expect: { h: 0, mi: 0 } },
  { id: "n03", category: "named-time", input: "dinner", example: "dinner → ~7pm", expect: { h: 19, mi: 0 } },
  { id: "n04", category: "named-time", input: "breakfast", example: "breakfast → ~8am", expect: { h: 8, mi: 0 } },
  { id: "n05", category: "named-time", input: "lunch", example: "lunch → ~12pm", expect: { h: 12, mi: 0 } },
  { id: "n06", category: "named-time", input: "teatime", example: "teatime → ~3pm", expect: { h: 15, mi: 0 } },
  { id: "n07", category: "named-time", input: "dawn", example: "dawn → ~6am", expect: { h: 6, mi: 0 } },
  { id: "n08", category: "named-time", input: "dusk", example: "dusk → ~9pm", expect: { h: 21, mi: 0 } },
  { id: "n09", category: "named-time", input: "morning", example: "morning → ~8am default", expect: { h: 8, mi: 0 } },
  { id: "n10", category: "named-time", input: "afternoon", example: "afternoon → ~1pm", expect: { h: 13, mi: 0 } },
  { id: "n11", category: "named-time", input: "evening", example: "evening → ~8pm", expect: { h: 20, mi: 0 } },
  { id: "n12", category: "named-time", input: "tonight", example: "tonight → evening today", expect: { y: 2026, mo: 6, d: 9, h: 20 } },

  // ── Relative day words ───────────────────────────────────────────
  { id: "r01", category: "relative-day", input: "today", example: "today @ default clock", expect: { y: 2026, mo: 6, d: 9 } },
  { id: "r02", category: "relative-day", input: "tod", example: "tod → today (abbrev)", expect: { y: 2026, mo: 6, d: 9 } },
  { id: "r03", category: "relative-day", input: "tomorrow", example: "tomorrow", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "r04", category: "relative-day", input: "tom", example: "tom → tomorrow", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "r05", category: "relative-day", input: "tmrw", example: "tmrw → tomorrow", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "r06", category: "relative-day", input: "tomorrow morning", example: "tomorrow morning", expect: { y: 2026, mo: 6, d: 10, h: 8 } },
  { id: "r07", category: "relative-day", input: "tomorrow at 9am", example: "tomorrow at 9am", expect: { y: 2026, mo: 6, d: 10, h: 9, mi: 0 } },
  { id: "r08", category: "relative-day", input: "tomorrow 9", example: "tomorrow 9", expect: { y: 2026, mo: 6, d: 10, h: 9 } },
  { id: "r09", category: "relative-day", input: "today at 5pm", example: "today at 5pm", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 0 } },
  { id: "r10", category: "relative-day", input: "tn", example: "tn → tonight", expect: { y: 2026, mo: 6, d: 9, h: 20 } },

  // ── Weekdays + abbrevs ───────────────────────────────────────────
  { id: "w01", category: "weekday", input: "monday", example: "next Monday", expect: { dow: 1 } },
  { id: "w02", category: "weekday", input: "mon", example: "mon → Monday", expect: { dow: 1 } },
  { id: "w03", category: "weekday", input: "thursday", example: "next Thursday (today is Thu → +7)", expect: { dow: 4, d: 16 } },
  { id: "w04", category: "weekday", input: "thur", example: "thur → Thursday", expect: { dow: 4 } },
  { id: "w05", category: "weekday", input: "th", example: "th → Thursday", expect: { dow: 4 } },
  { id: "w06", category: "weekday", input: "thur 9", example: "thur 9 → Thu 9am", expect: { dow: 4, h: 9 } },
  { id: "w07", category: "weekday", input: "thur9", example: "thur9 glued", expect: { dow: 4, h: 9 } },
  { id: "w08", category: "weekday", input: "thur 9am", example: "thur 9am", expect: { dow: 4, h: 9, mi: 0 } },
  { id: "w09", category: "weekday", input: "next monday", example: "next monday", expect: { dow: 1 } },
  { id: "w10", category: "weekday", input: "next monday at 2pm", example: "next monday at 2pm", expect: { dow: 1, h: 14 } },
  { id: "w11", category: "weekday", input: "friday afternoon", example: "friday afternoon", expect: { dow: 5, h: 13 } },
  { id: "w12", category: "weekday", input: "this friday", example: "this friday", expect: { dow: 5 } },

  // ── Relative durations ───────────────────────────────────────────
  { id: "d01", category: "duration", input: "2h", example: "2h → +2 hours", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 0 } },
  { id: "d02", category: "duration", input: "in 2 hours", example: "in 2 hours", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 0 } },
  { id: "d03", category: "duration", input: "in 2h", example: "in 2h", expect: { y: 2026, mo: 6, d: 9, h: 17 } },
  { id: "d04", category: "duration", input: "in an hour", example: "in an hour", expect: { y: 2026, mo: 6, d: 9, h: 16, mi: 0 } },
  { id: "d05", category: "duration", input: "in a hour", example: "in a hour (grammar)", expect: { y: 2026, mo: 6, d: 9, h: 16 } },
  { id: "d06", category: "duration", input: "30m", example: "30m → +30 min", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 30 } },
  { id: "d07", category: "duration", input: "in 30 minutes", example: "in 30 minutes", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 30 } },
  { id: "d08", category: "duration", input: "3 days", example: "3 days @ default clock", expect: { y: 2026, mo: 6, d: 12 } },
  { id: "d09", category: "duration", input: "in 3 days", example: "in 3 days", expect: { y: 2026, mo: 6, d: 12 } },
  { id: "d10", category: "duration", input: "in 1 week", example: "in 1 week", expect: { y: 2026, mo: 6, d: 16 } },
  { id: "d11", category: "duration", input: "2 weeks", example: "2 weeks", expect: { y: 2026, mo: 6, d: 23 } },
  { id: "d12", category: "duration", input: "in 2 months", example: "in 2 months", expect: { y: 2026, mo: 8, d: 9 } },

  // ── Timespans / presets ──────────────────────────────────────────
  { id: "t01", category: "timespan", input: "next week", example: "next week", expect: { anyValid: true } },
  { id: "t02", category: "timespan", input: "this weekend", example: "this weekend → Sat", expect: { dow: 6 } },
  { id: "t03", category: "timespan", input: "next month", example: "next month", expect: { y: 2026, mo: 7 } },
  { id: "t04", category: "timespan", input: "next year", example: "next year", expect: { y: 2027 } },
  { id: "t05", category: "timespan", input: "end of day", example: "end of day / eod", expect: { anyValid: true } },
  { id: "t06", category: "timespan", input: "eod", example: "eod", expect: { anyValid: true } },
  { id: "t07", category: "timespan", input: "later today", example: "later today", expect: { y: 2026, mo: 6, d: 9 } },

  // ── Absolute calendar ────────────────────────────────────────────
  { id: "a01", category: "absolute", input: "aug 7", example: "aug 7 → Aug 7", expect: { y: 2026, mo: 7, d: 7 } },
  { id: "a02", category: "absolute", input: "august 7", example: "august 7", expect: { y: 2026, mo: 7, d: 7 } },
  { id: "a03", category: "absolute", input: "aug 7th", example: "aug 7th", expect: { y: 2026, mo: 7, d: 7 } },
  { id: "a04", category: "absolute", input: "7 aug", example: "7 aug (DMY-ish)", expect: { mo: 7, d: 7 } },
  { id: "a05", category: "absolute", input: "august 7 2027", example: "august 7 2027", expect: { y: 2027, mo: 7, d: 7 } },
  { id: "a06", category: "absolute", input: "8/15", example: "8/15 → Aug 15 US", expect: { mo: 7, d: 15 } },
  { id: "a07", category: "absolute", input: "8/15/2026", example: "8/15/2026", expect: { y: 2026, mo: 7, d: 15 } },
  { id: "a08", category: "absolute", input: "2026-08-15", example: "ISO date", expect: { y: 2026, mo: 7, d: 15 } },
  { id: "a09", category: "absolute", input: "dec 25 at 9am", example: "dec 25 at 9am", expect: { mo: 11, d: 25, h: 9 } },
  { id: "a10", category: "absolute", input: "jan 1", example: "jan 1 (next year if past)", expect: { mo: 0, d: 1 } },

  // ── Combined / hard ──────────────────────────────────────────────
  { id: "h01", category: "combined", input: "next friday at 3:30pm", example: "next friday at 3:30pm", expect: { dow: 5, h: 15, mi: 30 } },
  { id: "h02", category: "combined", input: "in 3 days at 9am", example: "in 3 days at 9am", expect: { y: 2026, mo: 6, d: 12, h: 9 } },
  { id: "h03", category: "combined", input: "monday morning", example: "monday morning", expect: { dow: 1, h: 8 } },
  { id: "h04", category: "combined", input: "fri 830a", example: "fri 830a", expect: { dow: 5, h: 8, mi: 30 } },
  { id: "h05", category: "combined", input: "tomorrow noon", example: "tomorrow noon", expect: { y: 2026, mo: 6, d: 10, h: 12 } },
  { id: "h06", category: "combined", input: "tomorrow dinner", example: "tomorrow dinner", expect: { y: 2026, mo: 6, d: 10, h: 19 } },
  { id: "h07", category: "combined", input: "on thursday", example: "on thursday", expect: { dow: 4 } },
  { id: "h08", category: "combined", input: "this afternoon", example: "this afternoon", expect: { y: 2026, mo: 6, d: 9, h: 13 } },

  // ── Typos / prefixes / SH specials ───────────────────────────────
  { id: "p01", category: "prefix-typo", input: "tomorow", example: "tomorow typo", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "p02", category: "prefix-typo", input: "din", example: "din → dinner", expect: { h: 19 } },
  { id: "p03", category: "prefix-typo", input: "after", example: "after → afternoon", expect: { h: 13 } },
  { id: "p04", category: "prefix-typo", input: "wed", example: "wed → Wednesday", expect: { dow: 3 } },
  { id: "p05", category: "prefix-typo", input: "sept 1", example: "sept → September", expect: { mo: 8, d: 1 } },
  { id: "p06", category: "prefix-typo", input: "12 noon", example: "12 noon → noon", expect: { h: 12, mi: 0 } },

  // ── Edge / should-parse-something ────────────────────────────────
  { id: "e01", category: "edge", input: "in 15 mins", example: "in 15 mins", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 15 } },
  { id: "e02", category: "edge", input: "in 1 day", example: "in 1 day", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "e03", category: "edge", input: "next quarter", example: "next quarter", expect: { anyValid: true } },
  { id: "e04", category: "edge", input: "q1", example: "q1 → quarter (SH)", expect: { anyValid: true } },
  { id: "e05", category: "edge", input: "whenever", example: "someday alias", expect: { anyValid: true } },
  { id: "e06", category: "edge", input: "day after tomorrow", example: "day after tomorrow", expect: { y: 2026, mo: 6, d: 11 } },
  { id: "e07", category: "edge", input: "in a fortnight", example: "fortnight = 14 days", expect: { y: 2026, mo: 6, d: 23 } },
  { id: "e08", category: "edge", input: "at 9 tonight", example: "at 9 tonight", expect: { y: 2026, mo: 6, d: 9, h: 21 } },
  { id: "e09", category: "edge", input: "10am tomorrow", example: "10am tomorrow", expect: { y: 2026, mo: 6, d: 10, h: 10 } },
  { id: "e10", category: "edge", input: "july 4th 2026 6pm", example: "july 4th 2026 6pm", expect: { y: 2026, mo: 6, d: 4, h: 18 } },
  // ── Wave 2: word numbers, half/compound, from-now, end markers, by, daylight ──
  { id: "w2-01", category: "word-number", input: "in two hours", example: "in two hours", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 0 } },
  { id: "w2-02", category: "word-number", input: "in one hour", example: "in one hour", expect: { y: 2026, mo: 6, d: 9, h: 16, mi: 0 } },
  { id: "w2-03", category: "word-number", input: "three days", example: "three days", expect: { y: 2026, mo: 6, d: 12 } },
  { id: "w2-04", category: "word-number", input: "in five minutes", example: "in five minutes", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 5 } },
  { id: "w2-05", category: "half-decimal", input: "in half an hour", example: "in half an hour → +30m", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 30 } },
  { id: "w2-06", category: "half-decimal", input: "half an hour", example: "half an hour", expect: { y: 2026, mo: 6, d: 9, h: 15, mi: 30 } },
  { id: "w2-07", category: "half-decimal", input: "in 1.5 hours", example: "in 1.5 hours", expect: { y: 2026, mo: 6, d: 9, h: 16, mi: 30 } },
  { id: "w2-08", category: "half-decimal", input: "in 2.5h", example: "in 2.5h", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 30 } },
  { id: "w2-09", category: "compound-duration", input: "in 1 hour and 30 minutes", example: "compound duration", expect: { y: 2026, mo: 6, d: 9, h: 16, mi: 30 } },
  { id: "w2-10", category: "compound-duration", input: "in 2 hours and 15 mins", example: "compound duration", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 15 } },
  { id: "w2-11", category: "from-now", input: "2 hours from now", example: "2 hours from now", expect: { y: 2026, mo: 6, d: 9, h: 17, mi: 0 } },
  { id: "w2-12", category: "from-now", input: "3 days from now", example: "3 days from now", expect: { y: 2026, mo: 6, d: 12 } },
  { id: "w2-13", category: "end-marker", input: "eow", example: "end of week", expect: { anyValid: true } },
  { id: "w2-14", category: "end-marker", input: "end of week", example: "end of week", expect: { anyValid: true } },
  { id: "w2-15", category: "end-marker", input: "eom", example: "end of month", expect: { anyValid: true } },
  { id: "w2-16", category: "end-marker", input: "end of month", example: "end of month", expect: { anyValid: true } },
  { id: "w2-17", category: "end-marker", input: "cob", example: "close of business ~5pm", expect: { y: 2026, mo: 6, d: 9, h: 17 } },
  { id: "w2-18", category: "by-deadline", input: "by friday", example: "by friday", expect: { dow: 5 } },
  { id: "w2-19", category: "by-deadline", input: "by 5pm", example: "by 5pm", expect: { h: 17, mi: 0 } },
  { id: "w2-20", category: "by-deadline", input: "by tomorrow", example: "by tomorrow", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "w2-21", category: "daylight-weekday", input: "next monday morning", example: "next monday morning", expect: { dow: 1, h: 8 } },
  { id: "w2-22", category: "daylight-weekday", input: "friday night", example: "friday night", expect: { dow: 5, h: 20 } },
  { id: "w2-23", category: "daylight-weekday", input: "tomorrow evening", example: "tomorrow evening", expect: { y: 2026, mo: 6, d: 10, h: 20 } },
  { id: "w2-24", category: "ordinal-absolute", input: "7th of August", example: "7th of August", expect: { mo: 7, d: 7 } },
  { id: "w2-25", category: "ordinal-absolute", input: "the 15th", example: "the 15th of month", expect: { d: 15 } },
  { id: "w2-26", category: "ordinal-absolute", input: "Aug 7, 2026", example: "Aug 7, 2026", expect: { y: 2026, mo: 7, d: 7 } },
  { id: "w2-27", category: "week-relative", input: "this monday", example: "this monday (upcoming)", expect: { dow: 1 } },
  { id: "w2-28", category: "week-relative", input: "monday next week", example: "monday next week", expect: { dow: 1, d: 20 } },
  { id: "w2-29", category: "week-relative", input: "a week from monday", example: "a week from monday", expect: { dow: 1, d: 20 } },
  { id: "w2-30", category: "glued", input: "nextfri 2pm", example: "nextfri 2pm", expect: { dow: 5, h: 14 } },
  { id: "w2-31", category: "clock-lock", input: "12am", example: "12am → midnight", expect: { h: 0, mi: 0 } },
  { id: "w2-32", category: "clock-lock", input: "12pm", example: "12pm → noon", expect: { h: 12, mi: 0 } },
  { id: "w2-33", category: "clock-lock", input: "8 30a", example: "spaced 8 30a", expect: { h: 8, mi: 30 } },
  { id: "w2-34", category: "prefix-typo", input: "tommorrow", example: "tommorrow typo", expect: { y: 2026, mo: 6, d: 10 } },
  { id: "w2-35", category: "soft-relative", input: "later", example: "later → +3h", expect: { anyValid: true } },
  { id: "w2-36", category: "soft-relative", input: "in a few hours", example: "in a few hours → +3h", expect: { anyValid: true } },
  { id: "w2-37", category: "soft-relative", input: "in a bit", example: "in a bit → +30m", expect: { anyValid: true } },
  { id: "w2-38", category: "month-only", input: "next august", example: "next august → Aug 1", expect: { mo: 7, d: 1 } },
  { id: "w2-39", category: "month-only", input: "in august", example: "in august", expect: { mo: 7, d: 1 } },
  { id: "w2-40", category: "intl-date", input: "15/8", example: "15/8 DMY when day>12", expect: { mo: 7, d: 15 } },
  { id: "w2-41", category: "combined", input: "tomorrow at noon", example: "tomorrow at noon", expect: { y: 2026, mo: 6, d: 10, h: 12 } },
  { id: "w2-42", category: "combined", input: "monday 8am", example: "monday 8am", expect: { dow: 1, h: 8 } },
];

export function categoryStats(fixtures = FIXTURES) {
  const m = new Map();
  for (const f of fixtures) m.set(f.category, (m.get(f.category) || 0) + 1);
  return Object.fromEntries(m);
}
