// WCAG 2.x contrast (relative luminance, sRGB). Pure. Used by scripts/check-contrast.ts (D1) and its unit test.
// The pair list is §3.1.3 of docs/redesign/REDESIGN.md; `spec` is the ratio the spec printed, `min` what is needed.

export function luminance(hex: string): number {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m?.[1]) throw new Error(`not a #rrggbb colour: ${hex}`);
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = ch;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

export interface Pair {
  name: string;
  fg: string;
  bg: string;
  min: number;
  spec?: number;
}

export const LIGHT: readonly Pair[] = [
  { name: "text on bg", fg: "#0B1B2B", bg: "#F4F9FD", min: 4.5, spec: 16.43 },
  { name: "text on surface", fg: "#0B1B2B", bg: "#FFFFFF", min: 4.5, spec: 17.41 },
  { name: "text on surface-sunken", fg: "#0B1B2B", bg: "#E8F3FA", min: 4.5, spec: 15.45 },
  { name: "text-muted on bg", fg: "#475B6E", bg: "#F4F9FD", min: 4.5, spec: 6.63 },
  { name: "text-muted on surface", fg: "#475B6E", bg: "#FFFFFF", min: 4.5, spec: 7.02 },
  { name: "text-muted on surface-sunken", fg: "#475B6E", bg: "#E8F3FA", min: 4.5, spec: 6.23 },
  { name: "text-muted (placeholder) on field", fg: "#475B6E", bg: "#F3F9FE", min: 4.5, spec: 6.62 },
  { name: "border-strong vs field (input edge)", fg: "#64788A", bg: "#F3F9FE", min: 3, spec: 4.31 },
  { name: "text-subtle on surface (>= 24px, icons)", fg: "#64788A", bg: "#FFFFFF", min: 3, spec: 4.57 },
  { name: "link on surface", fg: "#0369A1", bg: "#FFFFFF", min: 4.5, spec: 5.93 },
  { name: "link on bg", fg: "#0369A1", bg: "#F4F9FD", min: 4.5, spec: 5.6 },
  { name: "on-primary on primary", fg: "#FFFFFF", bg: "#0369A1", min: 4.5, spec: 5.93 },
  { name: "on-primary on primary-hover", fg: "#FFFFFF", bg: "#075985", min: 4.5, spec: 7.56 },
  { name: "on-primary on primary-active", fg: "#FFFFFF", bg: "#0C4A6E", min: 4.5, spec: 9.46 },
  { name: "primary-soft-text on primary-soft", fg: "#075985", bg: "#E6F4FC", min: 4.5, spec: 6.74 },
  { name: "primary-soft-text on selected", fg: "#075985", bg: "#CDEAFB", min: 4.5, spec: 6.04 },
  { name: "border-strong vs surface (input edge)", fg: "#64788A", bg: "#FFFFFF", min: 3, spec: 4.57 },
  { name: "focus ring vs bg", fg: "#0284C7", bg: "#F4F9FD", min: 3, spec: 3.86 },
  { name: "focus ring vs surface", fg: "#0284C7", bg: "#FFFFFF", min: 3, spec: 4.1 },
  { name: "success text on own bg", fg: "#1A5A3C", bg: "#EEF7F1", min: 4.5, spec: 7.47 },
  { name: "warning text on own bg", fg: "#8A5A00", bg: "#FFF4DB", min: 4.5, spec: 5.42 },
  { name: "error text on own bg", fg: "#B42318", bg: "#FEF0EE", min: 4.5, spec: 5.92 },
  { name: "info text on own bg", fg: "#4338CA", bg: "#EEF2FF", min: 4.5, spec: 7.07 },
  { name: "error text on surface", fg: "#B42318", bg: "#FFFFFF", min: 4.5, spec: 6.57 },
  { name: "escalated chip", fg: "#FFFFFF", bg: "#1E293B", min: 4.5, spec: 14.63 },
  { name: "neutral chip", fg: "#334155", bg: "#EEF2F6", min: 4.5, spec: 9.2 },
  { name: "inverse text", fg: "#FFFFFF", bg: "#082F49", min: 4.5, spec: 13.88 },
  { name: "inverse muted on inverse", fg: "#A5DAF5", bg: "#082F49", min: 4.5, spec: 9.22 },
  { name: "inverse muted on inverse-raised", fg: "#A5DAF5", bg: "#0C4A6E", min: 4.5, spec: 6.28 },
  { name: "accent ink on neon", fg: "#082F49", bg: "#4FDBFF", min: 4.5, spec: 8.53 },
  { name: "text-secondary on surface", fg: "#30475C", bg: "#FFFFFF", min: 4.5 },
  { name: "on-destructive on destructive", fg: "#FFFFFF", bg: "#B42318", min: 4.5 },
  { name: "inverse focus ring (neon) vs inverse", fg: "#4FDBFF", bg: "#082F49", min: 3 },
];

export const DARK: readonly Pair[] = [
  { name: "text on bg", fg: "#E6F1F8", bg: "#06121C", min: 4.5, spec: 16.47 },
  { name: "text on surface", fg: "#E6F1F8", bg: "#0B1C2A", min: 4.5, spec: 15.08 },
  { name: "text on raised", fg: "#E6F1F8", bg: "#10263A", min: 4.5, spec: 13.45 },
  { name: "text-muted on bg", fg: "#8FA8BC", bg: "#06121C", min: 4.5, spec: 7.65 },
  { name: "text-muted on surface", fg: "#8FA8BC", bg: "#0B1C2A", min: 4.5, spec: 7 },
  { name: "text-muted on raised", fg: "#8FA8BC", bg: "#10263A", min: 4.5, spec: 6.24 },
  { name: "text-muted (placeholder) on field", fg: "#8FA8BC", bg: "#0E2233", min: 4.5, spec: 6.56 },
  { name: "border-strong vs field", fg: "#5F7A90", bg: "#0E2233", min: 3, spec: 3.61 },
  { name: "link on surface", fg: "#7DD3FC", bg: "#0B1C2A", min: 4.5, spec: 10.38 },
  { name: "on-primary on primary", fg: "#082F49", bg: "#38BDF8", min: 4.5, spec: 6.48 },
  { name: "on-primary on primary-hover", fg: "#082F49", bg: "#7DD3FC", min: 4.5, spec: 8.32 },
  { name: "primary-soft-text on primary-soft", fg: "#A5DAF5", bg: "#0C2F47", min: 4.5, spec: 9.22 },
  { name: "border-strong vs surface", fg: "#5F7A90", bg: "#0B1C2A", min: 3, spec: 3.85 },
  { name: "focus ring (neon) vs bg", fg: "#4FDBFF", bg: "#06121C", min: 3, spec: 11.62 },
  { name: "focus ring (neon) vs surface", fg: "#4FDBFF", bg: "#0B1C2A", min: 3, spec: 10.64 },
  { name: "success text on own bg", fg: "#7DC29C", bg: "#10261A", min: 4.5, spec: 7.66 },
  { name: "warning text on own bg", fg: "#F2C14E", bg: "#2A2110", min: 4.5, spec: 9.46 },
  { name: "error text on own bg", fg: "#FF8A7A", bg: "#2C1412", min: 4.5, spec: 7.54 },
  { name: "info text on own bg", fg: "#A5B4FC", bg: "#1A1D3A", min: 4.5, spec: 8.22 },
  { name: "error text on surface", fg: "#FF8A7A", bg: "#0B1C2A", min: 4.5, spec: 7.55 },
  { name: "escalated chip", fg: "#06121C", bg: "#E6F1F8", min: 4.5, spec: 16.47 },
  { name: "neutral chip", fg: "#B9CEDD", bg: "#1B3346", min: 4.5, spec: 8.04 },
  { name: "text-secondary on surface", fg: "#B9CEDD", bg: "#0B1C2A", min: 4.5 },
  { name: "on-destructive on destructive", fg: "#2C1412", bg: "#FF8A7A", min: 4.5 },
];

/** Pairs that must never be used as text: they fail (§3.1.3). The check asserts they really are below 4.5. */
export const FORBIDDEN: readonly Pair[] = [
  { name: "white on sky-500", fg: "#FFFFFF", bg: "#0EA5E9", min: 4.5, spec: 2.77 },
  { name: "slate-500 text below 24px on bg", fg: "#64788A", bg: "#F4F9FD", min: 4.5, spec: 4.31 },
  { name: "neon text on white", fg: "#4FDBFF", bg: "#FFFFFF", min: 4.5, spec: 1.63 },
];

export interface Result {
  pair: Pair;
  ratio: number;
  ok: boolean;
  specMatches: boolean;
}

export function check(pairs: readonly Pair[], forbidden = false): Result[] {
  return pairs.map((pair) => {
    const ratio = contrast(pair.fg, pair.bg);
    const ok = forbidden ? ratio < pair.min : ratio >= pair.min;
    const specMatches = pair.spec === undefined || Math.abs(Math.round(ratio * 100) / 100 - pair.spec) <= 0.02;
    return { pair, ratio, ok, specMatches };
  });
}
