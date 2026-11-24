import { useId } from "react";
import { cn } from "cn";

/**
 * Decorative "fluid" corner art (2026-11-24 look): rounded diagonal strokes and bubbles in the sky palette, drawn
 * from tokens so they follow the theme. Purely decorative: aria-hidden, no pointer events. `corner` flips the same
 * drawing into the bottom-left corner.
 */
export function FluidShapes({ corner = "top-right", className }: { corner?: "top-right" | "bottom-left"; className?: string }) {
  const id = useId().replace(/:/g, "");
  const a = `${id}-a`;
  const b = `${id}-b`;
  const c = `${id}-c`;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 400 300"
      className={cn("pointer-events-none select-none", corner === "bottom-left" && "rotate-180", className)}
    >
      <defs>
        <linearGradient id={a} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" className="[stop-color:var(--color-accent)]" />
          <stop offset="1" className="[stop-color:var(--color-primary)]" />
        </linearGradient>
        <linearGradient id={b} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" className="[stop-color:var(--color-chart-1)]" />
          <stop offset="1" className="[stop-color:var(--color-primary-active)]" />
        </linearGradient>
        <radialGradient id={c} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" className="[stop-color:var(--color-accent)]" />
          <stop offset="1" className="[stop-color:var(--color-primary)]" />
        </radialGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d="M205 255 L330 130" stroke={`url(#${a})`} strokeWidth="44" />
        <path d="M275 245 L420 100" stroke={`url(#${b})`} strokeWidth="44" />
        <path d="M150 170 L250 70" stroke={`url(#${a})`} strokeWidth="30" opacity="0.85" />
        <path d="M300 60 L360 0" stroke={`url(#${b})`} strokeWidth="30" opacity="0.9" />
        <path d="M345 300 L420 225" stroke={`url(#${a})`} strokeWidth="26" opacity="0.8" />
      </g>
      <circle cx="78" cy="60" r="18" fill={`url(#${c})`} />
      <circle cx="372" cy="270" r="14" fill={`url(#${c})`} />
    </svg>
  );
}
