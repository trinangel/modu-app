/**
 * Helpers for the interactive digital clock widget on Grade 4 & 5 time-telling cards.
 */

export interface ClockTime {
  hour: number;   // 1..12
  minute: number; // 0..59
}

const ONES_EN = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
];

const TEENS_EN: Record<number, string> = {
  10: "ten",
  11: "eleven",
  12: "twelve",
  13: "thirteen",
  14: "fourteen",
  15: "fifteen",
  16: "sixteen",
  17: "seventeen",
  18: "eighteen",
  19: "nineteen",
};

const TENS_EN: Record<number, string> = {
  2: "twenty",
  3: "thirty",
  4: "forty",
  5: "fifty",
};

const HOURS_EN: Record<number, string> = {
  1: "one",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
  11: "eleven",
  12: "twelve",
};

const WORD_TO_NUM: Record<string, number> = {
  oh: 0,
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
};

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function stepHour(hour: number, delta: 1 | -1): number {
  const zeroBased = ((hour - 1 + delta) % 12 + 12) % 12;
  return zeroBased + 1;
}

export function stepMinute(minute: number, delta: 1 | -1, step: 1 | 5): number {
  if (step === 1) {
    return ((minute + delta) % 60 + 60) % 60;
  }
  // Snap cleanly to multiples of 5 when stepping by 5 minutes
  if (minute % 5 === 0) {
    return ((minute + delta * 5) % 60 + 60) % 60;
  }
  if (delta > 0) {
    const next = Math.ceil(minute / 5) * 5;
    return next >= 60 ? 0 : next;
  }
  return Math.floor(minute / 5) * 5;
}

export function formatTimeEnglish(hour: number, minute: number): string {
  const safeHour = ((hour - 1) % 12 + 12) % 12 + 1;
  const safeMin = ((minute % 60) + 60) % 60;
  const hWord = HOURS_EN[safeHour];

  if (safeMin === 0) return `${hWord} o'clock`;
  if (safeMin < 10) return `${hWord} oh ${ONES_EN[safeMin]}`;
  if (safeMin < 20) return `${hWord} ${TEENS_EN[safeMin]}`;

  const tens = Math.floor(safeMin / 10);
  const ones = safeMin % 10;
  return ones === 0
    ? `${hWord} ${TENS_EN[tens]}`
    : `${hWord} ${TENS_EN[tens]}-${ONES_EN[ones]}`;
}

export function formatTimeKoreanParts(
  hour: number,
  minute: number,
  kind: "its" | "routine"
): { before: string; slot: string; after: string } {
  const safeHour = ((hour - 1) % 12 + 12) % 12 + 1;
  const safeMin = ((minute % 60) + 60) % 60;
  const slot = safeMin === 0 ? `${safeHour}시 정각` : `${safeHour}시 ${safeMin}분`;

  if (kind === "routine") {
    return { before: "저는 ", slot, after: "에 일어나요." };
  }
  return { before: "지금은 ", slot, after: "이에요." };
}

export function formatTimeKorean(
  hour: number,
  minute: number,
  kind: "its" | "routine"
): string {
  const p = formatTimeKoreanParts(hour, minute, kind);
  return `${p.before}${p.slot}${p.after}`;
}

function parseSingleHourToken(token: string): number | null {
  if (/^\d{1,2}$/.test(token)) {
    const n = Number(token);
    return n >= 1 && n <= 12 ? n : null;
  }
  const n = WORD_TO_NUM[token];
  return n !== undefined && n >= 1 && n <= 12 ? n : null;
}

/**
 * Parses numeric ("6:00", "7:30", "10 o'clock") or English-word ("eight twenty",
 * "eight oh five", "seven thirty", "one o'clock") preset strings into { hour, minute }.
 */
export function parsePresetTime(english: string): ClockTime | null {
  const s = english.trim().toLowerCase().replace(/[.?!]+$/, "");
  if (!s) return null;

  // 1. Numeric H:MM
  const colonMatch = s.match(/^(\d{1,2}):(\d{2})$/);
  if (colonMatch) {
    const h = Number(colonMatch[1]);
    const m = Number(colonMatch[2]);
    if (h >= 1 && h <= 12 && m >= 0 && m <= 59) return { hour: h, minute: m };
    return null;
  }

  // 2. "<hour> o'clock"
  const oclockMatch = s.match(/^([a-z0-9]+)\s+o['’]clock$/);
  if (oclockMatch) {
    const h = parseSingleHourToken(oclockMatch[1]);
    return h !== null ? { hour: h, minute: 0 } : null;
  }

  // 3. Word-based "<hour> <minute words>"
  const tokens = s.replace(/-/g, " ").split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;

  const h = parseSingleHourToken(tokens[0]);
  if (h === null) return null;

  if (tokens.length === 2) {
    const m = WORD_TO_NUM[tokens[1]];
    if (m !== undefined && m >= 0 && m <= 59) return { hour: h, minute: m };
    return null;
  }

  if (tokens.length === 3) {
    const a = WORD_TO_NUM[tokens[1]];
    const b = WORD_TO_NUM[tokens[2]];
    if (a === 0 && b !== undefined && b >= 1 && b <= 9) {
      return { hour: h, minute: b };
    }
    if (
      a !== undefined &&
      a >= 20 &&
      a % 10 === 0 &&
      b !== undefined &&
      b >= 1 &&
      b <= 9
    ) {
      return { hour: h, minute: a + b };
    }
  }

  return null;
}

export function isSameClockTime(a: ClockTime | null, b: ClockTime | null): boolean {
  return Boolean(a && b && a.hour === b.hour && a.minute === b.minute);
}
