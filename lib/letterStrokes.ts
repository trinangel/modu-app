/**
 * Grade 3 Alphabet Tracing — print/block stroke-order data for A–Z and a–z.
 *
 * Every glyph lives in a `0 0 100 100` viewBox and is pinned to the same four
 * handwriting guide lines so all 52 letters line up naturally:
 *   cap / top line  y = 16
 *   midline (x-height) y = 46
 *   baseline        y = 76
 *   descender line  y = 94   (g, j, p, q, y)
 *
 * Small marks that sit between lines (the i/j dots and the top of `t`) are the
 * only shapes that intentionally don't touch a guide line.
 *
 * Paths use only absolute M / L / C commands so `start` and `direction` can be
 * derived reliably from the path data itself (see `buildStrokes`).
 */

export const GUIDE_LINES = { cap: 16, mid: 46, base: 76, desc: 94 } as const;

export interface LetterStroke {
  /** 1-based stroke order */
  order: number;
  /** SVG path data inside the 0–100 viewBox */
  d: string;
  /** Where the numbered start dot is drawn */
  start: { x: number; y: number };
  /** Initial travel direction in degrees (0 = →, 90 = ↓, 180 = ←, 270 = ↑) */
  direction: number;
}

export type LetterCase = "upper" | "lower";

const num = (n: number) => Number(n.toFixed(2));

/** Ellipse path starting at the top and travelling counter-clockwise. */
function oval(cx: number, cy: number, rx: number, ry: number): string {
  const kx = 0.5523 * rx;
  const ky = 0.5523 * ry;
  const p = (...v: number[]) => v.map(num).join(" ");
  return [
    `M${p(cx, cy - ry)}`,
    `C${p(cx - kx, cy - ry, cx - rx, cy - ky, cx - rx, cy)}`,
    `C${p(cx - rx, cy + ky, cx - kx, cy + ry, cx, cy + ry)}`,
    `C${p(cx + kx, cy + ry, cx + rx, cy + ky, cx + rx, cy)}`,
    `C${p(cx + rx, cy - ky, cx + kx, cy - ry, cx, cy - ry)}`,
  ].join(" ");
}

/** Lowercase bowl hanging off the RIGHT side of a stem at x (b, p). */
function bowlRight(x: number): string {
  return (
    `M${x} 50 C${x + 5} 46.5 ${x + 10} 46 ${x + 15} 46 ` +
    `C${x + 23.3} 46 ${x + 30} 52.7 ${x + 30} 61 ` +
    `C${x + 30} 69.3 ${x + 23.3} 76 ${x + 15} 76 ` +
    `C${x + 10} 76 ${x + 5} 75.5 ${x} 72`
  );
}

/** Lowercase bowl on the LEFT side of a stem at x (d, g, q). */
function bowlLeft(x: number): string {
  return (
    `M${x} 50 C${x - 5} 46.5 ${x - 10} 46 ${x - 15} 46 ` +
    `C${x - 23.3} 46 ${x - 30} 52.7 ${x - 30} 61 ` +
    `C${x - 30} 69.3 ${x - 23.3} 76 ${x - 15} 76 ` +
    `C${x - 10} 76 ${x - 5} 75.5 ${x} 72`
  );
}

/** Derive start point + initial direction (degrees) from path data. */
function analyse(d: string): { start: { x: number; y: number }; direction: number } {
  const segs = Array.from(d.matchAll(/([MLC])([^MLC]*)/g)).map((m) => ({
    cmd: m[1],
    nums: m[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(Number),
  }));
  const first = segs[0];
  const start = { x: first.nums[0], y: first.nums[1] };
  const next = segs[1];
  let tx = start.x;
  let ty = start.y;
  if (next) {
    // L → its end point, C → its first control point
    tx = next.nums[0];
    ty = next.nums[1];
  }
  const angle = (Math.atan2(ty - start.y, tx - start.x) * 180) / Math.PI;
  return { start, direction: Math.round((angle + 360) % 360) };
}

function buildStrokes(paths: string[]): LetterStroke[] {
  return paths.map((d, i) => {
    const { start, direction } = analyse(d);
    return { order: i + 1, d, start, direction };
  });
}

const dot = (x: number, y: number) => `M${x} ${y - 1} L${x} ${y + 1}`;

const UPPER_PATHS: Record<string, string[]> = {
  A: ["M50 16 L28 76", "M50 16 L72 76", "M36 56 L64 56"],
  B: [
    "M34 16 L34 76",
    "M34 16 L50 16 C66 16 66 46 50 46 L34 46",
    "M34 46 L52 46 C72 46 72 76 52 76 L34 76",
  ],
  C: [
    "M68 28 C62 18 56 16 50 16 C36 16 30 30 30 46 C30 62 38 76 52 76 C60 76 66 72 70 64",
  ],
  D: ["M34 16 L34 76", "M34 16 L46 16 C72 16 72 76 46 76 L34 76"],
  E: ["M34 16 L34 76", "M34 16 L68 16", "M34 46 L60 46", "M34 76 L68 76"],
  F: ["M34 16 L34 76", "M34 16 L68 16", "M34 46 L60 46"],
  G: [
    "M68 28 C62 18 56 16 50 16 C36 16 30 30 30 46 C30 62 38 76 52 76 C64 76 70 68 70 58",
    "M54 58 L70 58",
  ],
  H: ["M34 16 L34 76", "M66 16 L66 76", "M34 46 L66 46"],
  I: ["M50 16 L50 76", "M38 16 L62 16", "M38 76 L62 76"],
  J: ["M56 16 L56 62 C56 72 50 76 44 76 C38 76 34 72 32 66", "M44 16 L68 16"],
  K: ["M34 16 L34 76", "M64 16 L34 50", "M46 37 L66 76"],
  L: ["M36 16 L36 76", "M36 76 L66 76"],
  M: ["M30 16 L30 76", "M30 16 L50 56", "M50 56 L70 16", "M70 16 L70 76"],
  N: ["M34 16 L34 76", "M34 16 L66 76", "M66 16 L66 76"],
  O: [oval(50, 46, 22, 30)],
  P: ["M34 16 L34 76", "M34 16 L50 16 C66 16 66 48 50 48 L34 48"],
  Q: [oval(50, 46, 22, 30), "M56 62 L70 76"],
  R: [
    "M34 16 L34 76",
    "M34 16 L50 16 C66 16 66 46 50 46 L34 46",
    "M48 46 L68 76",
  ],
  S: [
    "M66 26 C62 18 56 16 50 16 C40 16 34 22 34 30 C34 40 44 42 50 46 C58 50 66 54 66 62 C66 70 58 76 50 76 C42 76 36 72 32 64",
  ],
  T: ["M32 16 L68 16", "M50 16 L50 76"],
  U: ["M34 16 L34 56 C34 70 40 76 50 76 C60 76 66 70 66 56 L66 16"],
  V: ["M30 16 L50 76", "M50 76 L70 16"],
  W: ["M26 16 L38 76", "M38 76 L50 16", "M50 16 L62 76", "M62 76 L74 16"],
  X: ["M32 16 L68 76", "M68 16 L32 76"],
  Y: ["M32 16 L50 46", "M68 16 L50 46", "M50 46 L50 76"],
  Z: ["M32 16 L68 16", "M68 16 L32 76", "M32 76 L68 76"],
};

const LOWER_PATHS: Record<string, string[]> = {
  a: [oval(50, 61, 15, 15), "M65 46 L65 76"],
  b: ["M36 16 L36 76", bowlRight(36)],
  c: [
    "M64 52 C60 47.5 55 46 50 46 C41.7 46 35 52.7 35 61 C35 69.3 41.7 76 50 76 C55 76 60 74.5 64 70",
  ],
  d: [bowlLeft(64), "M64 16 L64 76"],
  e: [
    "M36 61 L65 61 C65 52.7 58.3 46 50 46 C41.7 46 35 52.7 35 61 C35 69.3 41.7 76 50 76 C56 76 61 73.5 64 70",
  ],
  f: ["M60 22 C57 17.5 54 16 50 16 C44.5 16 42 20.5 42 28 L42 76", "M32 46 L58 46"],
  g: [
    bowlLeft(64),
    "M64 46 L64 84 C64 91.5 58 94 50 94 C44 94 40 92 38 88",
  ],
  h: ["M36 16 L36 76", "M36 58 C38 50 43 46 50 46 C59 46 64 50 64 58 L64 76"],
  i: ["M50 46 L50 76", dot(50, 30)],
  j: ["M54 46 L54 84 C54 91.5 49 94 43 94 C39 94 36 92.5 34 90", dot(54, 30)],
  k: ["M36 16 L36 76", "M62 46 L36 64", "M46 57 L64 76"],
  l: ["M50 16 L50 76"],
  m: [
    "M32 46 L32 76",
    "M32 58 C32 51 36 46 41 46 C46 46 50 51 50 58 L50 76",
    "M50 58 C50 51 54 46 59 46 C64 46 68 51 68 58 L68 76",
  ],
  n: ["M37 46 L37 76", "M37 58 C37 51 42 46 50 46 C58 46 63 51 63 58 L63 76"],
  o: [oval(50, 61, 15, 15)],
  p: ["M36 46 L36 94", bowlRight(36)],
  q: [bowlLeft(64), "M64 46 L64 94"],
  r: ["M40 46 L40 76", "M40 58 C41 50 46 46 52 46 C56 46 59 47 61 49"],
  s: [
    "M62 52 C58 47.5 54 46 50 46 C43 46 38 49 38 54 C38 60 45 60 50 61 C56 62 62 64 62 69 C62 73.5 57 76 50 76 C44 76 40 74 37 70",
  ],
  t: ["M46 28 L46 70 C46 74 48 76 53 76 C56 76 58 75.5 60 74", "M36 46 L58 46"],
  u: [
    "M37 46 L37 64 C37 71.5 42 76 50 76 C56 76 61 72 63 66",
    "M63 46 L63 76",
  ],
  v: ["M36 46 L50 76", "M50 76 L64 46"],
  w: ["M30 46 L40 76", "M40 76 L50 46", "M50 46 L60 76", "M60 76 L70 46"],
  x: ["M36 46 L64 76", "M64 46 L36 76"],
  y: ["M36 46 L51 76", "M64 46 L44 94"],
  z: ["M36 46 L64 46", "M64 46 L36 76", "M36 76 L64 76"],
};

export const UPPERCASE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const UPPERCASE_STROKES: Record<string, LetterStroke[]> = Object.fromEntries(
  Object.entries(UPPER_PATHS).map(([k, v]) => [k, buildStrokes(v)])
);

export const LOWERCASE_STROKES: Record<string, LetterStroke[]> = Object.fromEntries(
  Object.entries(LOWER_PATHS).map(([k, v]) => [k, buildStrokes(v)])
);

/** `letter` may be given in either case; `letterCase` picks the glyph. */
export function getLetterStrokes(letter: string, letterCase: LetterCase): LetterStroke[] {
  if (letterCase === "upper") return UPPERCASE_STROKES[letter.toUpperCase()] ?? [];
  return LOWERCASE_STROKES[letter.toLowerCase()] ?? [];
}
