"use client";

// Story wrapper (§4.9.2, §6.2): the section intro (beat 0) and the seven steps share ONE sticky stage and one WebGL context.
// The DOM carries the meaning: step text is real HTML, the active step gets aria-current="step", the wrapper exposes
// data-beat for tests. Scroll → a continuous beat in a ref (rAF-throttled, no React render per frame); React state
// changes only when the integer beat changes. The canvas mounts after first idle, never under reduced motion.
import dynamic from "next/dynamic";
import { Pause, Play } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { beatFromBlocks } from "./three/keyframes";
import { decideTier, readTierInputs, readUserOff, writeUserOff, type Tier } from "./three/tier";
import { LoopStill } from "./loop-still";
import { cn } from "cn";

// The rail fills to the active step (a fixed class set: no style attributes under the nonce-only CSP).
const RAIL = ["h-0", "h-[7%]", "h-[21%]", "h-[36%]", "h-[50%]", "h-[64%]", "h-[79%]", "h-full"] as const;

const LoopStage = dynamic(() => import("./three/LoopStage"), { ssr: false });

export interface StoryStep {
  title: string;
  body: string;
}

export function StoryWrapper({ hero, steps }: { hero: React.ReactNode; steps: readonly StoryStep[] }) {
  const wrapper = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const blocks = useRef<(HTMLElement | null)[]>([]);
  const beatRef = useRef(0);
  // Filled by the lazy stage (R3F root invalidate) so this chunk never imports three or R3F (D8).
  const invalidateRef = useRef<() => void>(() => {});
  const [beat, setBeat] = useState(0);
  const [tier, setTier] = useState<Tier | null>(null);
  const [paused, setPaused] = useState(false);

  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [mount, setMount] = useState(false);

  // Tier: decided once, after first idle (H1 stays the LCP element; the still holds the space).
  useEffect(() => {
    const decide = () => {
      const t = decideTier(readTierInputs());
      setTier(t);
      setPaused(false);
      if (t > 0) setMount(true);
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(decide);
    else setTimeout(decide, 300);
  }, []);

  // Scroll → continuous beat (pure beatFromBlocks), rAF-throttled.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const vh = window.innerHeight;
      const rects = blocks.current.map((b) => {
        const r = b?.getBoundingClientRect();
        return [r?.top ?? Infinity, r?.height ?? 1] as const;
      });
      const b = beatFromBlocks(rects, vh * 0.45);
      beatRef.current = b;
      const whole = Math.min(7, Math.floor(b));
      setBeat((prev) => (prev === whole ? prev : whole));
      invalidateRef.current();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // 0 frames when the stage is off-screen or the tab is hidden.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting && document.visibilityState === "visible"));
    io.observe(el);
    const onVis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const drop = useCallback(() => setTier((t) => (t === 2 ? 1 : 0)), []);
  const lost = useCallback(() => setTier(0), []);
  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    writeUserOff(next);
  };

  const live = tier === 1 || tier === 2;
  const state = !live ? "static" : paused ? "paused" : "running";

  return (
    <section
      ref={wrapper}
      data-story
      data-beat={beat}
      aria-label="How Dueloop works"
      className="story relative grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
    >
        <div
          ref={(el) => {
            blocks.current[0] = el;
          }}
          data-story-block={0}
          className="row-start-1 flex min-h-[55svh] flex-col justify-center gap-4 gutter py-16 text-ink lg:col-start-1 lg:min-h-[80svh] lg:pr-12 lg:pl-[max(var(--gutter),calc((100vw-var(--content-max))/2+var(--gutter)))]"
        >
          {hero}
        </div>
        <div className="row-start-3 gutter lg:col-start-1 lg:row-start-2 lg:pr-12 lg:pl-[max(var(--gutter),calc((100vw-var(--content-max))/2+var(--gutter)))]">
          <ol className="relative grid">
            {/* Progress rail: fills as the reader scrolls from step to step. */}
            <span aria-hidden="true" className="absolute top-[35vh] bottom-[35vh] left-[0.9rem] w-px bg-line md:left-[1.15rem]">
              <span className={cn("absolute inset-x-0 top-0 bg-brand transition-[height] duration-700 ease-(--ease-standard)", RAIL[Math.min(7, beat)])} />
            </span>
            {steps.map((s, i) => {
              const on = beat === i + 1;
              const done = beat > i + 1;
              return (
                <li
                  key={s.title}
                  ref={(el) => {
                    blocks.current[i + 1] = el;
                  }}
                  data-story-block={i + 1}
                  aria-current={on ? "step" : undefined}
                  className="story-step relative flex min-h-[70vh] items-center py-8 pl-10 md:pl-12 lg:min-h-[85vh]"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-1/2 left-0 z-10 grid size-[1.85rem] -translate-y-1/2 place-items-center rounded-full border t-caption font-medium tabular-nums transition-all duration-500 md:size-[2.3rem]",
                      on ? "scale-110 border-brand bg-brand text-on-brand shadow-elev-2" : done ? "border-brand bg-panel text-link" : "border-line-strong bg-panel text-ink-muted",
                    )}
                  >
                    {i + 1}
                  </span>
                  <div
                    className={cn(
                      "story-card grid w-full min-w-0 gap-3 rounded-xl border p-5 md:p-6",
                      on ? "translate-x-0 border-line-strong bg-panel text-ink opacity-100 shadow-elev-2" : "translate-x-1 border-line bg-panel text-ink-muted opacity-60",
                    )}
                  >
                    <h3 className="t-heading-md text-ink">{s.title}</h3>
                    <p className="t-body-md max-w-[56ch]">{s.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="h-[30vh]" aria-hidden="true" />
        </div>

      <div className="sticky top-14 z-(--z-raised) row-start-2 h-[42svh] md:h-[46svh] lg:top-[72px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100svh-96px)] lg:self-start lg:pt-0">
        <div
          ref={stage}
          data-tier={tier ?? "pending"}
          data-3d-state={state}
          className="stage relative h-full w-full overflow-hidden"
        >
          {/* Tier 0 and the server render: one still per beat (cross-fade on beat change; instant with reduced motion). */}
          <div className={cn("absolute inset-0 grid place-items-center", live && ready && "opacity-0")} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((b) => (
              <LoopStill
                key={b}
                beat={b}
                priority={b === 0}
                className={cn("still absolute h-full w-full object-contain", (live ? 0 : beat) === b ? "opacity-100" : "opacity-0")}
              />
            ))}
          </div>
          {mount && live ? (
            <div className={cn("canvas-fade absolute inset-0", ready ? "opacity-100" : "opacity-0")}>
              <LoopStage
                beatRef={beatRef}
                tier={tier as 1 | 2}
                onInvalidate={(fn) => {
                  invalidateRef.current = fn;
                }}
                paused={paused}
                visible={visible}
                onFirstFrame={() => setReady(true)}
                onTierDrop={drop}
                onContextLost={lost}
              />
            </div>
          ) : null}
          {/* Where the reader is: the step's name pops in, and seven dots stretch at the current step. */}
          <div aria-hidden="true" className="pointer-events-none absolute top-4 left-4 z-(--z-raised)">
            <span key={beat} className="feat-pop inline-flex items-center gap-2 rounded-full border border-line bg-panel/90 px-3 py-1.5 t-caption shadow-elev-1">
              <span className="font-medium text-link tabular-nums">{beat === 0 ? "Start" : `Step ${beat} of ${steps.length}`}</span>
              <span className="text-ink">{beat === 0 ? "The invoice loop" : steps[beat - 1]?.title}</span>
            </span>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute bottom-6 left-1/2 z-(--z-raised) flex -translate-x-1/2 gap-1.5">
            {steps.map((st, i) => (
              <span
                key={st.title}
                className={cn("h-1.5 rounded-full transition-all duration-500 ease-(--ease-standard)", i + 1 === beat ? "w-7 bg-brand" : i + 1 < beat ? "w-1.5 bg-brand/60" : "w-1.5 bg-line-strong")}
              />
            ))}
          </div>
          {tier !== null ? (
            <button
              type="button"
              onClick={live ? togglePause : () => {
                writeUserOff(false);
                const t = decideTier({ ...readTierInputs(), userOff: false });
                setTier(t);
                if (t > 0) setMount(true);
              }}
              aria-pressed={live ? paused : undefined}
              disabled={!live && !readUserOff()}
              className="press absolute right-3 bottom-3 z-(--z-raised) inline-flex min-h-11 items-center gap-2 rounded-full bg-inverse-raised px-4 t-caption font-semibold text-ink-inverse hover:brightness-110 disabled:opacity-80"
            >
              {live && !paused ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {live ? (paused ? "Play animation" : "Pause animation") : "Animation off"}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
