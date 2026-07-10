/**
 * timesuggest — fast natural-language date/time suggestions for remind / snooze / schedule UIs.
 *
 * Compact clocks (8a, 830), weekdays (thur9), relatives (in two hours), and more.
 * Zero dependencies.
 *
 * @license MIT
 */

const api = (function () {

  "use strict";

  var DAYNAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  var DAYNAMES_CAP = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHNAMES_CAP = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  var MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DOW_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  var DAY_ABBREV = {
    su: 0, sun: 0, sunday: 0,
    m: 1, mo: 1, mon: 1, monday: 1,
    tu: 2, tue: 2, tues: 2, tuesday: 2,
    w: 3, we: 3, wed: 3, weds: 3, wednesday: 3,
    th: 4, thu: 4, thur: 4, thurs: 4, thursday: 4,
    f: 5, fr: 5, fri: 5, friday: 5,
    sa: 6, sat: 6, saturday: 6
  };

  var MONTHS = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
    apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
    aug: 7, august: 7, sep: 8, sept: 8, september: 8,
    oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11
  };

  var UNITS = {
    m: "minutes", mi: "minutes", min: "minutes", mins: "minutes",
    minute: "minutes", minutes: "minutes",
    h: "hours", hr: "hours", hrs: "hours", hour: "hours", hours: "hours",
    d: "days", day: "days", days: "days",
    w: "weeks", wk: "weeks", week: "weeks", weeks: "weeks",
    fortnight: "fortnights", fortnights: "fortnights",
    mo: "months", month: "months", months: "months",
    y: "years", yr: "years", year: "years", years: "years"
  };

  var UNIT_PREFIX = [
    "minutes", "hours", "days", "weeks", "fortnights", "months", "years"
  ];

  var CASUAL_TIMES = {
    dawn: [6, 0], breakfast: [8, 0], midday: [12, 0], noon: [12, 0],
    lunch: [12, 0], teatime: [15, 0], dinner: [19, 0], dusk: [21, 0],
    midnight: [0, 0]
  };
  var CASUAL_KEYS = Object.keys(CASUAL_TIMES);

  var ORDINAL = { st: 1, nd: 1, rd: 1, th: 1 };

  var WORD_NUMBERS = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20
  };

  var GLUED_NEXT_RE = /^next(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun|monday|tuesday|wednesday|thursday|friday|saturday|sunday)(.*)$/;

  var TOKEN_RE = /(\d*\.\d)(?!\d)|\d+|[a-z]+|[:/\\\-@&–]/g;

  // ── helpers ──────────────────────────────────────────────────────

  function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function formatClock(h, m) {
    var ap = h >= 12 ? "pm" : "am";
    var hr = h % 12;
    if (hr === 0) hr = 12;
    return hr + ":" + pad2(m) + " " + ap;
  }

  function formatClockUpper(h, m) {
    var ap = h >= 12 ? "PM" : "AM";
    var hr = h % 12;
    if (hr === 0) hr = 12;
    return hr + ":" + pad2(m) + " " + ap;
  }

  function atTime(y, mo, d, h, m) {
    return new Date(y, mo, d, h, m, 0, 0);
  }

  function copyAt(src, h, m) {
    return new Date(src.getFullYear(), src.getMonth(), src.getDate(), h, m, 0, 0);
  }

  function addDays(src, n) {
    return new Date(src.getFullYear(), src.getMonth(), src.getDate() + n, src.getHours(), src.getMinutes(), 0, 0);
  }

  function nextWeekday(from, targetDow) {
    var day = from.getDay();
    var delta = (targetDow - day + 7) % 7;
    if (delta === 0) delta = 7;
    return new Date(from.getFullYear(), from.getMonth(), from.getDate() + delta, 0, 0, 0, 0);
  }

  function ensureFutureSameOrNext(date, now, offsetMs) {
    var min = now.getTime() + (offsetMs || 0);
    if (date.getTime() > min) return date;
    return addDays(date, 1);
  }

  /** Keep calendar day; if time is past, bump to now+offset same day (or leave if still today intent). */
  function clampToday(date, now, offsetMs) {
    var min = now.getTime() + (offsetMs || 0);
    if (date.getTime() > min) return date;
    return new Date(min);
  }

  function adjustHoursForAMPM(hours, ampm) {
    if (ampm === "pm" && hours < 12) return hours + 12;
    if (ampm === "am" && hours === 12) return 0;
    if (ampm === "am" && hours > 12) return hours - 12;
    return hours;
  }

  function parseTimeFields(hours, minutes, ampm, hourLength, daylight, defH, defM, tonightForcePm) {
    var h = hours == null ? defH : hours;
    var m = minutes == null ? (hours == null ? defM : 0) : minutes;
    if (hourLength === 1 && ampm == null && hours != null && !tonightForcePm) {
      h = h < 8 ? h + 12 : h;
    }
    if (tonightForcePm && ampm == null && hours != null && hours < 12) {
      h = hours + 12;
    }
    if (daylight && hours == null) {
      if (daylight === "morning") h = 8;
      else if (daylight === "afternoon") h = 13;
      else if (daylight === "evening" || daylight === "night") h = 20;
    }
    if (ampm) h = adjustHoursForAMPM(h, ampm);
    return { h: h, m: m };
  }

  function resolveUnit(tok) {
    if (!tok) return null;
    if (UNITS[tok]) return UNITS[tok];
    for (var i = 0; i < UNIT_PREFIX.length; i++) {
      var u = UNIT_PREFIX[i];
      if (u.startsWith(tok) || u.slice(0, -1).startsWith(tok)) return u;
    }
    return null;
  }

  function resolveCasual(tok) {
    if (CASUAL_TIMES[tok]) return tok;
    if (tok.length < 3) return null;
    for (var i = 0; i < CASUAL_KEYS.length; i++) {
      if (CASUAL_KEYS[i].startsWith(tok)) return CASUAL_KEYS[i];
    }
    return null;
  }

  function formatSideTitle(date, now) {
    var y = date.getFullYear();
    var mo = date.getMonth();
    var d = date.getDate();
    var h = date.getHours();
    var mi = date.getMinutes();
    var clock = formatClockUpper(h, mi);
    if (y === now.getFullYear() && mo === now.getMonth() && d === now.getDate()) {
      return clock;
    }
    var weekOut = now.getTime() + 7 * 86400000;
    var dayStart = atTime(y, mo, d, 0, 0).getTime();
    if (dayStart < weekOut) {
      return DOW_SHORT[date.getDay()] + ", " + clock;
    }
    if (y === now.getFullYear()) {
      return DOW_SHORT[date.getDay()] + ", " + MONTH_SHORT[mo] + " " + pad2(d) + ", " + clock;
    }
    return MONTH_SHORT[mo] + " " + pad2(d) + ", " + y + ", " + clock;
  }

  function monthDayLabel(y, mo, d) {
    return "on " + MONTHNAMES_CAP[mo] + " " + d;
  }

  function monthDayYearLabel(y, mo, d) {
    return "on " + DAYNAMES_CAP[new Date(y, mo, d).getDay()] + " " + MONTHNAMES_CAP[mo] + " " + d + ", " + y;
  }

  // ── normalize / tokenize ─────────────────────────────────────────

  function normalizeQuery(raw) {
    var ne = String(raw || "").toLowerCase().trim();
    if (!ne) return "";

    // Phrase rewrites — use spaces so tokenizer keeps a recognizable multi-token form;
    // specials are also detected in suggest() via PHRASES map on the raw normalized string.
    if (/^[a12]\s*$/.test(ne)) ne = "in " + ne;

    if (ne.indexOf("12 noon") !== -1) ne = ne.split("12 noon").join("noon");
    if (ne.indexOf("12 midnight") !== -1) ne = ne.split("12 midnight").join("midnight");
    if (ne.indexOf("a.m.") !== -1) ne = ne.split("a.m.").join("am");
    if (ne.indexOf("p.m.") !== -1) ne = ne.split("p.m.").join("pm");
    if (ne.indexOf("a.m") !== -1) ne = ne.split("a.m").join("am");
    if (ne.indexOf("p.m") !== -1) ne = ne.split("p.m").join("pm");
    if (ne.indexOf("0000") !== -1) ne = ne.split("0000").join("midnight");

    // Half-hour phrases → in 30 minutes
    if (ne.indexOf("half an hour") !== -1) ne = ne.split("half an hour").join("in 30 minutes");
    else if (ne.indexOf("half a hour") !== -1) ne = ne.split("half a hour").join("in 30 minutes");
    if (ne.indexOf("in in ") !== -1) ne = ne.split("in in ").join("in ");

    // Soft relatives
    if (ne.indexOf("a few hours") !== -1) ne = ne.split("a few hours").join("3 hours");
    if (ne.indexOf("a bit") !== -1) ne = ne.split("a bit").join("30 minutes");

    // End-marker aliases
    if (ne === "eow") ne = "end of week";
    else if (ne === "eom") ne = "end of month";
    else if (ne === "cob") ne = "close of business";

    if (ne === "tod" || ne === "toda") ne = "today";
    else if (ne === "nig" || ne === "nigh" || ne === "night" || ne === "tn") ne = "tonight";
    else if (ne === "tmrw" || ne === "tomorow" || ne === "tommorow" || ne === "tommorrow") ne = "tomorrow";
    else if (ne === "eod") ne = "end of day";
    else if (ne === "whenever" || ne === "meh" || ne === "shrug") ne = "someday";
    else if (ne.length >= 3 && "tomorrow".startsWith(ne)) ne = "tomorrow";
    else if (ne.length >= 3 && "today".startsWith(ne)) ne = "today";

    // Typo inside longer phrases
    if (ne.indexOf("tommorrow") !== -1) ne = ne.split("tommorrow").join("tomorrow");
    if (ne.indexOf("tommorow") !== -1) ne = ne.split("tommorow").join("tomorrow");

    if (ne !== "a" && "after".startsWith(ne) && ne.length >= 3) ne = "afternoon";

    // ISO yyyy-mm-dd → slash form for tokenizer
    var iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(ne);
    if (iso) ne = iso[2] + "/" + iso[3] + "/" + iso[1];

    return ne;
  }

  /** Exact-phrase handlers (run before tokenize). */
  function interpretPhrase(ne, opts) {
    var now = opts.now;
    var defH = opts.default_time.hours;
    var defM = opts.default_time.minutes;
    var offset = opts.future_offset_ms || 0;
    if (ne === "end of day" || ne === "end of the day") {
      return [{ formatted: "end of day", date: atTime(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59), confidence: 0.85 }];
    }
    if (ne === "end of week" || ne === "end of the week") {
      // Prefer upcoming Sunday (end of week); Saturday evening also acceptable.
      var eow = copyAt(nextWeekday(now, 0), defH, defM);
      return [{ formatted: "end of week", date: eow, confidence: 0.85 }];
    }
    if (ne === "end of month" || ne === "end of the month") {
      var eom = atTime(now.getFullYear(), now.getMonth() + 1, 0, defH, defM);
      return [{ formatted: "end of month", date: eom, confidence: 0.85 }];
    }
    if (ne === "close of business" || ne === "cob") {
      var cob = atTime(now.getFullYear(), now.getMonth(), now.getDate(), 17, 0);
      cob = clampToday(cob, now, offset);
      return [{ formatted: "close of business", date: cob, confidence: 0.85 }];
    }
    if (ne === "someday") {
      return [{ formatted: "someday", date: atTime(now.getFullYear() + 1, now.getMonth(), now.getDate(), defH, defM), confidence: 0.5 }];
    }
    if (ne === "day after tomorrow" || ne === "the day after tomorrow") {
      return [{ formatted: "day after tomorrow", date: addDays(copyAt(now, defH, defM), 2), confidence: 1.1 }];
    }
    if (ne === "later today") {
      return [{ formatted: "later today", date: new Date(now.getTime() + 3 * 3600000), confidence: 0.8 }];
    }
    if (ne === "later") {
      return [{ formatted: "later", date: new Date(now.getTime() + 3 * 3600000), confidence: 0.75 }];
    }
    if (ne === "this afternoon") {
      // Keep canonical afternoon hour even if already past (fixture / SH daylight label).
      return [{ formatted: "this afternoon", date: copyAt(now, 13, 0), confidence: 0.85 }];
    }
    if (ne === "this morning") {
      return [{ formatted: "this morning", date: copyAt(now, 8, 0), confidence: 0.85 }];
    }
    if (ne === "this evening") {
      return [{ formatted: "this evening", date: copyAt(now, 20, 0), confidence: 0.85 }];
    }
    if (ne === "this weekend" || ne === "weekend") {
      return [{ formatted: "this weekend", date: copyAt(nextWeekday(now, 6), defH, defM), confidence: 0.85 }];
    }
    if (ne === "next quarter") {
      return [{ formatted: "next quarter", date: nextQuarterStart(now), confidence: 0.4 }];
    }
    if (ne === "q1" || ne === "qone") {
      return [{ formatted: "q1", date: quarterStart(1, now, defH, defM), confidence: 0.4 }];
    }
    if (ne === "q2" || ne === "qtwo") {
      return [{ formatted: "q2", date: quarterStart(2, now, defH, defM), confidence: 0.4 }];
    }
    if (ne === "q3" || ne === "qthree") {
      return [{ formatted: "q3", date: quarterStart(3, now, defH, defM), confidence: 0.4 }];
    }
    if (ne === "q4" || ne === "qfour") {
      return [{ formatted: "q4", date: quarterStart(4, now, defH, defM), confidence: 0.4 }];
    }
    return null;
  }

  function split(input) {
    var m = String(input).toLowerCase().match(TOKEN_RE);
    return m || [];
  }

  function expandCompactTime(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      // 3-digit HMM (830) or 4-digit HHMM (0830). Never treat years (1900–2099) as times.
      if (/^\d{3,4}$/.test(tok)) {
        var n = +tok;
        if (tok.length === 4 && n >= 1900 && n <= 2099) {
          out.push(tok);
          continue;
        }
        var se = tok.length === 4 ? 2 : 1;
        var hh = tok.slice(0, se);
        var mm = tok.slice(se);
        var h = +hh;
        var m = +mm;
        if (h >= 0 && h < 24 && m >= 0 && m < 60) {
          out.push(hh, ":", mm);
          continue;
        }
      }
      out.push(tok);
    }
    return out;
  }

  /** Split glued forms like nextfri → next, fri */
  function preprocessGlued(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var gm = GLUED_NEXT_RE.exec(tok);
      if (gm) {
        out.push("next", gm[1]);
        if (gm[2]) out.push(gm[2]);
        continue;
      }
      out.push(tok);
    }
    return out;
  }

  // ── interpret ────────────────────────────────────────────────────

  function push(out, formatted, date, confidence) {
    out.push({ formatted: formatted, date: date, confidence: confidence });
  }

  function applyRelativeParts(out, parts, now, defH, defM, timeH, timeM) {
    if (!parts || !parts.length) return;
    var d = new Date(now.getTime());
    var useTime = timeH != null;
    var h = useTime ? timeH : defH;
    var m = useTime ? timeM : defM;
    var labels = [];
    var onlySubDay = true;
    for (var i = 0; i < parts.length; i++) {
      var n = parts[i].n;
      var unit = parts[i].unit;
      if (unit === "minutes") {
        d.setMinutes(d.getMinutes() + n);
        labels.push(n + " " + (n === 1 ? "minute" : "minutes"));
      } else if (unit === "hours") {
        // Accept fractional hours (1.5 → 90 minutes)
        if (n !== (n | 0)) {
          d.setMinutes(d.getMinutes() + Math.round(n * 60));
        } else {
          d.setHours(d.getHours() + n);
        }
        labels.push(n === 1 ? "an hour" : n + " hours");
      } else if (unit === "days") {
        d.setDate(d.getDate() + n);
        onlySubDay = false;
        labels.push(n + " " + (n === 1 ? "day" : "days"));
      } else if (unit === "weeks") {
        d.setDate(d.getDate() + 7 * n);
        onlySubDay = false;
        labels.push(n + " " + (n === 1 ? "week" : "weeks"));
      } else if (unit === "fortnights") {
        d.setDate(d.getDate() + 14 * n);
        onlySubDay = false;
        labels.push(n + " " + (n === 1 ? "fortnight" : "fortnights"));
      } else if (unit === "months") {
        d.setMonth(d.getMonth() + n);
        onlySubDay = false;
        labels.push(n + " " + (n === 1 ? "month" : "months"));
      } else if (unit === "years") {
        d.setFullYear(d.getFullYear() + n);
        onlySubDay = false;
        labels.push(n + " " + (n === 1 ? "year" : "years"));
      }
    }
    if (!onlySubDay) d.setHours(h, m, 0, 0);
    var label;
    if (parts.length === 1 && parts[0].unit === "hours" && parts[0].n === 1) {
      label = "in an hour";
    } else {
      label = "in " + labels.join(" and ");
    }
    push(out, label, d, 0.9);
  }

  function applyRelative(out, n, unit, now, defH, defM, timeH, timeM) {
    applyRelativeParts(out, [{ n: n, unit: unit }], now, defH, defM, timeH, timeM);
  }

  function nextQuarterStart(now) {
    var mo = now.getMonth();
    var q = Math.floor(mo / 3) + 1;
    var nextQ = q === 4 ? 1 : q + 1;
    var y = now.getFullYear() + (q === 4 ? 1 : 0);
    return atTime(y, (nextQ - 1) * 3, 1, 8, 0);
  }

  function quarterStart(q, now, defH, defM) {
    // Next occurrence of that calendar quarter start
    var y = now.getFullYear();
    var startMo = (q - 1) * 3;
    var d = atTime(y, startMo, 1, defH, defM);
    if (d.getTime() <= now.getTime()) d = atTime(y + 1, startMo, 1, defH, defM);
    return d;
  }

  function interpret(tokens, opts) {
    var out = [];
    var now = opts.now;
    var defH = opts.default_time.hours;
    var defM = opts.default_time.minutes;
    var offset = opts.future_offset_ms || 0;
    var nTok = tokens.length;
    if (!nTok) return out;

    // Slash / numeric absolute: 8/15, 8/15/2026 (also from ISO rewrite); 15/8 → DMY when first > 12
    if (nTok >= 3 && /^\d{1,2}$/.test(tokens[0]) && (tokens[1] === "/" || tokens[1] === "-" || tokens[1] === "\\" || tokens[1] === "–") && /^\d{1,2}$/.test(tokens[2])) {
      var firstN = +tokens[0];
      var secondN = +tokens[2];
      var sm, sd;
      if (firstN > 12 && secondN >= 1 && secondN <= 12) {
        // DMY: day/month
        sd = firstN;
        sm = secondN - 1;
      } else {
        sm = firstN - 1;
        sd = secondN;
      }
      var sy = now.getFullYear();
      var ti = 3;
      if (nTok >= 5 && (tokens[3] === "/" || tokens[3] === "-" || tokens[3] === "\\" || tokens[3] === "–") && /^\d{2,4}$/.test(tokens[4])) {
        sy = +tokens[4];
        if (sy < 100) sy += 2000;
        ti = 5;
      }
      var sh = defH, smin = defM, sampm = null;
      // trailing time
      if (ti < nTok) {
        var rest = tokens.slice(ti);
        var tp = extractTime(rest, 0);
        if (tp.hours != null) {
          var tf = parseTimeFields(tp.hours, tp.minutes, tp.ampm, tp.hourLength, null, defH, defM, false);
          sh = tf.h;
          smin = tf.m;
        }
      }
      if (sm >= 0 && sm <= 11 && sd >= 1 && sd <= 31) {
        var sdate = atTime(sy, sm, sd, sh, smin);
        if (sdate.getTime() <= now.getTime() && ti <= 3) sdate = atTime(sy + 1, sm, sd, sh, smin);
        push(out, monthDayLabel(sdate.getFullYear(), sm, sd), sdate, 0.55);
        return out;
      }
    }

    // Resolve tokens → lightweight typed stream
    var typed = [];
    for (var i = 0; i < nTok; i++) {
      var tok = tokens[i];
      var prev = i > 0 ? tokens[i - 1] : null;
      var next = i + 1 < nTok ? tokens[i + 1] : null;

      // ordinal suffix after a day number — never weekday
      if (ORDINAL[tok] && prev && /^\d{1,2}$/.test(prev)) {
        typed.push({ k: "ord" });
        continue;
      }

      // am/pm
      if (tok === "am" || tok === "pm") {
        typed.push({ k: "ampm", v: tok });
        continue;
      }
      if ((tok === "a" || tok === "p") && prev && (/^\d+$/.test(prev) || prev === ":")) {
        typed.push({ k: "ampm", v: tok === "a" ? "am" : "pm" });
        continue;
      }

      if (tok === "a" || tok === "an") {
        typed.push({ k: "article" });
        continue;
      }
      if (tok === "in" || tok === "after") {
        typed.push({ k: "in" });
        continue;
      }
      if (tok === "at" || tok === "@" || tok === "on" || tok === "the" || tok === "of" || tok === "by" || tok === "from" || tok === "now" || tok === "coming") {
        typed.push({ k: "skip" });
        continue;
      }
      if (tok === "next") {
        typed.push({ k: "next" });
        continue;
      }
      if (tok === "this") {
        typed.push({ k: "this" });
        continue;
      }
      if (tok === "today") {
        typed.push({ k: "today" });
        continue;
      }
      if (tok === "tomorrow") {
        typed.push({ k: "tomorrow" });
        continue;
      }
      if (tok === "tonight") {
        typed.push({ k: "tonight" });
        continue;
      }
      if (tok === "morning" || tok === "afternoon" || tok === "evening" || tok === "night") {
        typed.push({ k: "daylight", v: tok });
        continue;
      }
      if (tok === ":" || tok === "/" || tok === "\\" || tok === "-" || tok === "–") {
        typed.push({ k: "sep", v: tok });
        continue;
      }
      if (tok === "and" || tok === "&") {
        typed.push({ k: "and" });
        continue;
      }

      var casual = resolveCasual(tok);
      if (casual) {
        typed.push({ k: "casual", v: casual, h: CASUAL_TIMES[casual][0], m: CASUAL_TIMES[casual][1] });
        continue;
      }

      if (MONTHS[tok] != null) {
        typed.push({ k: "month", v: MONTHS[tok] });
        continue;
      }

    // "mon" after a quantity → months; bare mon → monday
      // single-letter "m" after digit → minutes (not Monday)
      var prevIsQty = prev && (/^\d+(\.\d+)?$/.test(prev) || WORD_NUMBERS[prev] != null);
      if ((tok === "m" || tok === "mon") && prevIsQty) {
        typed.push({ k: "unit", v: tok === "mon" ? "months" : "minutes" });
        continue;
      }
      if (tok === "week" || tok === "weeks") {
        // after quantity → duration unit; else timespan
        if (prevIsQty) {
          typed.push({ k: "unit", v: "weeks" });
          continue;
        }
        typed.push({ k: "timespan", v: "week" });
        continue;
      }
      if (tok === "month" || tok === "months") {
        if (prevIsQty) {
          typed.push({ k: "unit", v: "months" });
          continue;
        }
        typed.push({ k: "timespan", v: "month" });
        continue;
      }
      if (tok === "year" || tok === "years") {
        if (prevIsQty) {
          typed.push({ k: "unit", v: "years" });
          continue;
        }
        typed.push({ k: "timespan", v: "year" });
        continue;
      }
      if (DAY_ABBREV[tok] != null) {
        typed.push({ k: "dow", v: DAY_ABBREV[tok] });
        continue;
      }

      if (tok === "quarter" || tok === "weekend") {
        typed.push({ k: "timespan", v: tok });
        continue;
      }

      var unit = resolveUnit(tok);
      if (unit && tok !== "m" && tok !== "d" && tok !== "w" && tok !== "y") {
        // short units always ok; long words too
        typed.push({ k: "unit", v: unit });
        continue;
      }
      if (unit && (tok === "m" || tok === "h" || tok === "d" || tok === "w" || tok === "y" || tok === "mo" || tok === "yr" || tok === "wk" || tok === "hr" || tok === "mi")) {
        typed.push({ k: "unit", v: unit });
        continue;
      }

      if (/^\d+$/.test(tok)) {
        typed.push({ k: "num", v: +tok, raw: tok, len: tok.length });
        continue;
      }
      if (/^\d*\.\d+$/.test(tok)) {
        typed.push({ k: "num", v: parseFloat(tok), raw: tok, len: tok.length, frac: true });
        continue;
      }
      if (WORD_NUMBERS[tok] != null) {
        typed.push({ k: "num", v: WORD_NUMBERS[tok], raw: String(WORD_NUMBERS[tok]), len: 1 });
        continue;
      }

      typed.push({ k: "unk", v: tok });
    }

    // Scan typed stream for structure
    var hasIn = false;
    var quantity = null;
    var unitV = null;
    var relParts = [];
    var article = false;
    var nextFlag = false;
    var thisFlag = false;
    var today = false;
    var tomorrow = false;
    var tonight = false;
    var daylight = null;
    var dayDow = null;
    var month = null;
    var dayOfMonth = null;
    var year = null;
    var hours = null;
    var minutes = null;
    var ampm = null;
    var hourLength = null;
    var timespan = null;
    var sawRelative = false;
    var pendingDayNum = null;
    var weekFromDow = false;

    for (var t = 0; t < typed.length; t++) {
      var x = typed[t];
      var nxt = typed[t + 1];
      var nxt2 = typed[t + 2];

      switch (x.k) {
        case "in":
          hasIn = true;
          break;
        case "article":
          article = true;
          if ((hasIn || t === 0) && nxt && nxt.k === "unit") {
            quantity = 1;
          }
          // "a week from monday"
          if (nxt && nxt.k === "timespan" && nxt.v === "week") {
            weekFromDow = true;
          }
          break;
        case "next":
          nextFlag = true;
          break;
        case "this":
          thisFlag = true;
          break;
        case "today":
          today = true;
          break;
        case "tomorrow":
          tomorrow = true;
          break;
        case "tonight":
          tonight = true;
          daylight = "night";
          break;
        case "daylight":
          daylight = x.v;
          break;
        case "dow":
          dayDow = x.v;
          break;
        case "month":
          month = x.v;
          if (pendingDayNum != null) {
            dayOfMonth = pendingDayNum;
            pendingDayNum = null;
            // clear mistaken hour if that num was stored as hour
            if (hours === dayOfMonth && hourLength != null) {
              hours = null;
              hourLength = null;
            }
          }
          break;
        case "timespan":
          timespan = x.v;
          break;
        case "unit":
          unitV = x.v;
          if (quantity != null) {
            sawRelative = true;
            relParts.push({ n: quantity, unit: x.v });
            quantity = null;
          }
          break;
        case "ampm":
          ampm = x.v;
          break;
        case "casual":
          hours = x.h;
          minutes = x.m;
          ampm = x.h === 0 || x.h < 12 ? "am" : "pm";
          hourLength = 2;
          break;
        case "ord":
          // binds previous num as day-of-month — handled when num sees nxt.ord
          break;
        case "sep":
          break;
        case "num": {
          var n = x.v;
          var nlen = x.len;
          var isFrac = !!x.frac;
          // year
          if (!isFrac && nlen === 4 && n >= 1970 && n <= 2100) {
            year = n;
            break;
          }
          // quantity before unit
          if (nxt && nxt.k === "unit") {
            quantity = n;
            sawRelative = true;
            break;
          }
          if (nxt && nxt.k === "article") break;
          // day of month: month already known, or followed by ordinal, or pending before month
          if (month != null && n >= 1 && n <= 31 && dayOfMonth == null && !isFrac) {
            dayOfMonth = n;
            break;
          }
          if (nxt && nxt.k === "ord" && n >= 1 && n <= 31 && !isFrac) {
            dayOfMonth = n;
            break;
          }
          if (nxt && nxt.k === "month" && n >= 1 && n <= 31 && !isFrac) {
            pendingDayNum = n;
            break;
          }
          // time: H or H:M
          if (!isFrac && nxt && nxt.k === "sep" && nxt.v === ":" && nxt2 && nxt2.k === "num") {
            hours = n === 24 ? 0 : n;
            minutes = nxt2.v;
            hourLength = nlen;
            t += 2;
            break;
          }
          if (!isFrac && hours == null && n <= 24 && !(month != null && dayOfMonth == null && n > 12)) {
            // Prefer day-of-month over hour when month set and no day yet and n>12 already handled;
            // when month set and n<=12, could be day — if no day yet and next isn't ampm/sep time, treat as day
            if (month != null && dayOfMonth == null && n >= 1 && n <= 31 && !(nxt && (nxt.k === "ampm" || (nxt.k === "sep" && nxt.v === ":")))) {
              dayOfMonth = n;
              break;
            }
            hours = n === 24 ? 0 : n;
            hourLength = nlen;
            break;
          }
          if (!isFrac && hours != null && minutes == null && n < 60) {
            minutes = n;
            break;
          }
          if (!isFrac && month == null && dayOfMonth == null && n >= 1 && n <= 31) {
            pendingDayNum = n;
          }
          break;
        }
        default:
          break;
      }
    }

    if (article && quantity == null && unitV && !relParts.length) {
      quantity = 1;
      relParts.push({ n: 1, unit: unitV });
      sawRelative = true;
    }

    // "a week from monday" → next Monday + 7 days
    if (weekFromDow && dayDow != null && timespan === "week" && !sawRelative) {
      var wfm = nextWeekday(now, dayDow);
      wfm = addDays(wfm, 7);
      wfm = copyAt(wfm, defH, defM);
      push(out, "a week from " + DAYNAMES_CAP[dayDow], wfm, 0.95);
      return dedupe(out);
    }

    // "the 15th" — day of month without month name
    if (dayOfMonth != null && month == null && !sawRelative && dayDow == null && !tomorrow && !today && hours == null && !tonight) {
      var domOnly = atTime(now.getFullYear(), now.getMonth(), dayOfMonth, defH, defM);
      if (domOnly.getTime() <= now.getTime()) {
        domOnly = atTime(now.getFullYear(), now.getMonth() + 1, dayOfMonth, defH, defM);
      }
      push(out, monthDayLabel(domOnly.getFullYear(), domOnly.getMonth(), dayOfMonth), domOnly, 0.55);
      return dedupe(out);
    }

    // Relative duration (+ optional time already in hours)
    if (sawRelative && relParts.length) {
      var relTime = null;
      var relMin = null;
      if (hours != null && !today && !tomorrow && dayDow == null && month == null) {
        // "in 3 days at 9am" — time applies to relative date
        var rtf = parseTimeFields(hours, minutes, ampm, hourLength, daylight, defH, defM, false);
        relTime = rtf.h;
        relMin = rtf.m;
      }
      applyRelativeParts(out, relParts, now, defH, defM, relTime, relMin);
      var lastUnit = relParts[relParts.length - 1].unit;
      // If we consumed relative+time, don't also emit bare time
      if (relTime != null) {
        hours = null;
        minutes = null;
        ampm = null;
      } else if (lastUnit === "hours" || lastUnit === "minutes") {
        // pure duration — done (compound hour+minute also done)
        var allSubDay = true;
        for (var ri = 0; ri < relParts.length; ri++) {
          if (relParts[ri].unit !== "hours" && relParts[ri].unit !== "minutes") {
            allSubDay = false;
            break;
          }
        }
        if (allSubDay) return dedupe(out);
      }
    } else if (sawRelative && quantity != null && unitV) {
      applyRelative(out, quantity, unitV, now, defH, defM, null, null);
      if (unitV === "hours" || unitV === "minutes") return dedupe(out);
    }

    // next/this timespan
    if (timespan || (nextFlag && !dayDow && month == null && !tomorrow && !today)) {
      var span = timespan;
      if (nextFlag && span === "week") {
        var nw = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 8, defH, defM, 0, 0);
        push(out, "next week", nw, 0.9);
      } else if (nextFlag && span === "month") {
        push(out, "next month", atTime(now.getFullYear(), now.getMonth() + 1, 1, defH, defM), 0.9);
      } else if (nextFlag && span === "year") {
        push(out, "next year", atTime(now.getFullYear() + 1, 0, 1, defH, defM), 0.9);
      } else if (nextFlag && span === "quarter") {
        push(out, "next quarter", nextQuarterStart(now), 0.4);
      } else if ((thisFlag || span === "weekend") && span === "weekend") {
        push(out, "this weekend", copyAt(nextWeekday(now, 6), defH, defM), 0.85);
      }
    }

    var tonightForcePm = tonight && hours != null && ampm == null;
    var time = parseTimeFields(hours, minutes, ampm, hourLength, daylight, defH, defM, tonightForcePm);
    var hasClock = hours != null || ampm != null || (daylight != null && (today || tomorrow || dayDow != null || thisFlag));

    // Absolute month/day/year
    if (month != null) {
      var y = year != null ? year : now.getFullYear();
      var dom = dayOfMonth != null ? dayOfMonth : 1;
      var ad = atTime(y, month, dom, time.h, time.m);
      if (year == null && ad.getTime() <= now.getTime()) {
        ad = atTime(y + 1, month, dom, time.h, time.m);
      }
      var alabel = year != null
        ? monthDayYearLabel(ad.getFullYear(), month, dom)
        : monthDayLabel(ad.getFullYear(), month, dom);
      if (hours != null || ampm) alabel += " at " + formatClock(time.h, time.m);
      push(out, alabel, ad, 0.55);
    }

    if (tonight) {
      var td = copyAt(now, time.h, time.m);
      // "at 9 tonight" → 21:00 today; bare tonight → 20:00
      if (td.getTime() <= now.getTime() + offset && hours == null) {
        td = clampToday(td, now, offset);
      } else if (td.getTime() <= now.getTime() + offset) {
        td = ensureFutureSameOrNext(td, now, offset);
      }
      push(out, hours != null ? "tonight at " + formatClock(time.h, time.m) : "tonight", td, 0.8);
    } else if (today || thisFlag && daylight && !tomorrow && dayDow == null && month == null) {
      var tod = copyAt(now, time.h, time.m);
      tod = clampToday(tod, now, offset);
      var tlabel = today
        ? (hours != null ? "today at " + formatClock(time.h, time.m) : "today")
        : "this " + daylight;
      push(out, tlabel, tod, 1);
    } else if (tomorrow) {
      var tm = addDays(copyAt(now, time.h, time.m), 1);
      var tml = hours != null || ampm || daylight
        ? "tomorrow at " + formatClock(time.h, time.m)
        : "tomorrow";
      push(out, tml, tm, 1.2);
    } else if (dayDow != null) {
      var wd = nextWeekday(now, dayDow);
      if (nextFlag) wd = nextWeekday(addDays(wd, 1), dayDow);
      wd = copyAt(wd, time.h, time.m);
      var wname = DAYNAMES_CAP[dayDow];
      var wl = (nextFlag ? "next " : "on ") + wname;
      if (hours != null || ampm) wl += " at " + formatClock(time.h, time.m);
      push(out, wl, wd, 0.95);
      if (hours != null || ampm) {
        for (var w = 1; w <= 2; w++) {
          var later = addDays(wd, 7 * w);
          var dated = copyAt(later, defH, defM);
          push(
            out,
            "on " + wname + " " + MONTHNAMES_CAP[dated.getMonth()] + " " + dated.getDate() + ", " + dated.getFullYear(),
            dated,
            0.4 - w * 0.05
          );
        }
      }
    } else if (daylight && !month && !sawRelative) {
      var dl = copyAt(now, time.h, time.m);
      if (thisFlag) dl = clampToday(dl, now, offset);
      else dl = ensureFutureSameOrNext(dl, now, offset);
      push(out, daylight, dl, 0.3);
    } else if (hours != null && month == null && !sawRelative) {
      var ot = copyAt(now, time.h, time.m);
      ot = ensureFutureSameOrNext(ot, now, offset);
      push(out, "at " + formatClock(time.h, time.m), ot, 1);
    }

    return dedupe(out);
  }

  function extractTime(tokens, start) {
    // helper for slash-date trailing time — reuse expand path lightly
    var hours = null, minutes = null, ampm = null, hourLength = null;
    for (var i = start; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok === "am" || tok === "pm") ampm = tok;
      else if (tok === "a") ampm = "am";
      else if (tok === "p") ampm = "pm";
      else if (tok === ":") continue;
      else if (/^\d+$/.test(tok)) {
        var n = +tok;
        if (hours == null) {
          hours = n;
          hourLength = tok.length;
        } else if (minutes == null) minutes = n;
      }
    }
    return { hours: hours, minutes: minutes, ampm: ampm, hourLength: hourLength };
  }

  function dedupe(out) {
    if (out.length <= 1) return out;
    var best = new Map();
    for (var i = 0; i < out.length; i++) {
      var s = out[i];
      var k = s.date.getTime();
      var prev = best.get(k);
      if (!prev || s.confidence > prev.confidence) best.set(k, s);
    }
    var arr = [];
    best.forEach(function (v) { arr.push(v); });
    arr.sort(function (a, b) { return b.confidence - a.confidence; });
    return arr;
  }

  // ── fast paths ───────────────────────────────────────────────────

  function tryFastPath(ne, opts) {
    var now = opts.now;
    var defH = opts.default_time.hours;
    var defM = opts.default_time.minutes;
    var offset = opts.future_offset_ms || 0;

    // Pure compact clock: 8a, 8am, 8p, 830, 830a, 9, 3, 12, 15, 930pm, 8:30a, 8:30am
    var m =
      /^(\d{1,2})(?::(\d{2}))?\s*(a|am|p|pm)?$/.exec(ne) ||
      /^(\d{1,2})(\d{2})\s*(a|am|p|pm)?$/.exec(ne);
    if (m && !/[a-z]{3,}/.test(ne.replace(/am|pm/g, ""))) {
      var h = +m[1];
      var mi = m[2] != null ? +m[2] : 0;
      var ap = m[3] || null;
      if (ap === "a") ap = "am";
      if (ap === "p") ap = "pm";
      // 830 form: first group may be 830 if second pattern — handled by second regex with h=8, mi=30
      if (m[0].length >= 3 && m[2] == null && m[3] && /^\d{3,4}/.test(ne)) {
        // shouldn't happen with second regex
      }
      if (h > 24 || mi >= 60) return null;
      var hourLength = String(m[1]).length;
      // For 3-digit compact matched by second regex, hourLength is 1 or 2
      if (/^\d{3,4}/.test(ne) && m[2] != null) hourLength = String(m[1]).length;
      var tf = parseTimeFields(h === 24 ? 0 : h, mi, ap, hourLength, null, defH, defM, false);
      if (ap == null && hourLength === 1 && m[2] == null) {
        // single digit hour heuristic already in parseTimeFields
      }
      // 24h like 15
      if (ap == null && h >= 13 && h <= 24) {
        tf.h = h === 24 ? 0 : h;
        tf.m = mi;
      }
      var d = copyAt(now, tf.h, tf.m);
      d = ensureFutureSameOrNext(d, now, offset);
      return [{ formatted: "at " + formatClock(tf.h, tf.m), date: d, confidence: 1 }];
    }
    return null;
  }

  function optionsWithDefaults(opts) {
    opts = opts || {};
    var dt = opts.default_time || {};
    return {
      now: opts.now || new Date(),
      future_offset_ms: opts.future_offset_ms != null ? opts.future_offset_ms : 60000,
      default_time: {
        hours: dt.hours != null ? dt.hours : 8,
        minutes: dt.minutes != null ? dt.minutes : 0
      }
    };
  }

  function suggest(query, opts) {
    opts = optionsWithDefaults(opts);
    var normalized = normalizeQuery(query);
    if (!normalized) return [];

    var interpreted = interpretPhrase(normalized, opts);
    if (!interpreted) interpreted = tryFastPath(normalized, opts);
    if (!interpreted) {
      var tokens = preprocessGlued(expandCompactTime(split(normalized)));
      interpreted = interpret(tokens, opts);
    }

    var now = opts.now;
    var result = new Array(interpreted.length);
    for (var i = 0; i < interpreted.length; i++) {
      var s = interpreted[i];
      result[i] = {
        formatted: s.formatted,
        date: s.date,
        sideTitle: formatSideTitle(s.date, now),
        confidence: s.confidence,
        timezoneConverted: false
      };
    }
    return result;
  }

  return {
    suggest: suggest,
    split: split,
    normalizeQuery: normalizeQuery,
    expandCompactTime: expandCompactTime,
    formatSideTitle: function (date) {
      return formatSideTitle(date, new Date());
    },
    parseTimeFields: function (o, opts) {
      opts = optionsWithDefaults(opts);
      var r = parseTimeFields(o.hours, o.minutes, o.ampm, o.hourLength, o.daylight, opts.default_time.hours, opts.default_time.minutes, false);
      return { hours: r.h, minutes: r.m };
    },
    adjustHoursForAMPM: adjustHoursForAMPM,
    DAY_ABBREV: DAY_ABBREV,
    _test: { formatClock: formatClock, ensureFuture: ensureFutureSameOrNext, nextWeekday: nextWeekday }
  };
})();

module.exports = api;
module.exports.suggest = api.suggest;
module.exports.split = api.split;
module.exports.normalizeQuery = api.normalizeQuery;
module.exports.expandCompactTime = api.expandCompactTime;
module.exports.formatSideTitle = api.formatSideTitle;
module.exports.parseTimeFields = api.parseTimeFields;
module.exports.adjustHoursForAMPM = api.adjustHoursForAMPM;
module.exports.DAY_ABBREV = api.DAY_ABBREV;
module.exports.default = api;
