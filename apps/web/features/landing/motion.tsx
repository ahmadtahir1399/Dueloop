"use client";

// Shared motion plumbing for the landing scenes (hero window, feature cards, seven steps). A section owns one
// MotionCtx: scenes run only while that section is on screen, not paused, and motion is allowed; under reduced
// motion every scene shows its final, settled frame. No style attributes anywhere (the nonce-only CSP blocks them):
// changing positions and widths come from fixed class sets, or from element.style (CSSOM), which CSP allows.
import { Loader2 } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { cn } from "cn";

export interface Motion {
  running: boolean;
  still: boolean;
}
export const MotionCtx = createContext<Motion>({ running: false, still: true });
export const useMotion = () => useContext(MotionCtx);

/** On-screen, paused and reduced-motion state for one section. */
export function useMotionRoot<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const onChange = () => setReduce(mq.matches);
    mq.addEventListener("change", onChange);
    const el = ref.current;
    const io = el ? new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.05 }) : null;
    if (el && io) io.observe(el);
    return () => {
      io?.disconnect();
      mq.removeEventListener("change", onChange);
    };
  }, []);
  return { ref, paused, setPaused, reduce, motion: { running: inView && !paused && !reduce, still: reduce } satisfies Motion };
}

/** Steps through `durations` (ms each) in a loop while running; holds while paused; still = last step. */
export function useLoop(durations: readonly number[]): number {
  const { running, still } = useMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (still || !running) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % durations.length), durations[step] ?? 1000);
    return () => window.clearTimeout(id);
  }, [step, running, still, durations]);
  return still ? durations.length - 1 : step;
}

/** Plays `durations` once from mount and holds on the last step (a scene that replays when it is shown again). */
export function useSequence(durations: readonly number[]): number {
  const { running, still } = useMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (still || !running || step >= durations.length - 1) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), durations[step] ?? 600);
    return () => window.clearTimeout(id);
  }, [step, running, still, durations]);
  return still ? durations.length - 1 : step;
}

/** A number that eases to its target, or jumps when motion is still. */
export function useCount(target: number, ms = 700): number {
  const { still } = useMotion();
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (still) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      setShown(Math.round(a + (target - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, still]);
  return shown;
}

const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
/** Integer cents (minor units) as US dollars. */
export const usd = (cents: number) => USD.format(cents / 100);

export type Tone = "idle" | "busy" | "ok" | "held" | "warn";
const PILL: Record<Tone, string> = { idle: "text-ink-muted", busy: "text-link", ok: "text-success-ink", held: "text-info-ink", warn: "text-warning-ink" };
const DOT: Record<Tone, string> = { idle: "bg-ink-muted", busy: "bg-link", ok: "bg-success-ink", held: "bg-info-ink", warn: "bg-warning-ink" };

export function Status({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5 t-caption font-medium transition-colors duration-300", PILL[tone], className)}>
      {tone === "busy" ? (
        <Loader2 className="size-3 shrink-0 animate-spin motion-reduce:animate-none" />
      ) : (
        <span className={cn("size-1.5 shrink-0 rounded-full transition-colors duration-300", DOT[tone])} />
      )}
      {children}
    </span>
  );
}

/** A pointer cursor (decorative). Position it with classes and transition-all. */
export function Cursor({ className }: { className?: string }) {
  return (
    <svg className={cn("pointer-events-none absolute size-5 text-ink drop-shadow-sm", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 3l14 8-6 1.5L10 19z" className="fill-panel" />
    </svg>
  );
}
