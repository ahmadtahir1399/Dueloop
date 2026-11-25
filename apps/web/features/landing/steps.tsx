"use client";

// "From import to paid in seven steps" (landing, 2026-11-25): a tab list of the seven steps beside one large app
// window that plays the active step's scene. Steps advance on their own while the section is on screen; hovering or
// focusing the section, or the Pause button, holds the current step; under reduced motion nothing advances and each
// scene shows its final frame. The tabs are real controls (arrow keys move between them); the step's text is in the
// tab panel, and the scene is decorative (aria-hidden). Example data in US dollars. No style attributes: the
// progress bar is driven through element.style (CSSOM), which the nonce-only CSP allows.
import { ArrowRight, BadgeCheck, CalendarDays, Check, FileSpreadsheet, Lock, Mail, MessageCircle, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import { COPY } from "./copy";
import { Cursor, MotionCtx, Status, useCount, useMotionRoot, useSequence, usd } from "./motion";

const STEP_MS = 6200;

/* ---------- scenes (each plays once when shown, then holds) ---------- */

function Frame({ title, meta, children }: { title: string; meta?: string; children: React.ReactNode }) {
  return (
    <div className="relative min-h-[23rem] overflow-hidden rounded-xl border border-line bg-panel shadow-elev-3">
      <div className="flex items-center gap-3 border-b border-line px-5 py-3">
        <span className="t-body-sm font-semibold text-ink">{title}</span>
        {meta ? <span className="ml-auto truncate t-caption text-ink-muted">{meta}</span> : null}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-4 p-5">{children}</div>
    </div>
  );
}

function ImportScene() {
  const s = useSequence([500, 550, 550, 550, 550, 700, 600, 2000]);
  const map = [
    ["Inv No", "Invoice number"],
    ["Client", "Customer name"],
    ["Total", "Amount"],
    ["Due", "Due date"],
  ] as const;
  const fresh = useCount(s >= 5 ? 12 : 0, 600);
  const changed = useCount(s >= 5 ? 3 : 0, 600);
  return (
    <Frame title="Import" meta="Upload · Match columns · Preview · Done">
      <div className="feat-in flex items-center gap-3 rounded-lg border border-dashed border-line-strong px-4 py-3">
        <FileSpreadsheet strokeWidth={1.5} className="size-5 shrink-0 text-ink-muted" />
        <span className="min-w-0 truncate t-body-sm text-ink">november-invoices.csv</span>
        <span className="ml-auto shrink-0 t-caption text-ink-muted">16 rows · 4 KB</span>
      </div>
      <ul className="grid min-w-0 grid-cols-1 gap-1.5">
        {map.slice(0, Math.max(0, Math.min(4, s))).map(([from, to]) => (
          <li key={from} className="feat-in grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md bg-sunken px-3 py-2 t-caption">
            <span className="truncate font-mono text-ink-muted">{from}</span>
            <ArrowRight className="size-3.5 text-ink-muted" />
            <span className="truncate text-ink">{to}</span>
            <Check className="size-3.5 text-success-ink" />
          </li>
        ))}
      </ul>
      <div className={cn("grid grid-cols-3 gap-2 transition-opacity duration-500", s >= 5 ? "opacity-100" : "opacity-0")}>
        {[
          ["New", String(fresh), "text-ink"],
          ["Changed", String(changed), "text-ink"],
          ["To fix", "1", "text-warning-ink"],
        ].map(([k, v, c]) => (
          <div key={k} className="rounded-md border border-line px-3 py-2">
            <span className="block t-caption text-ink-muted">{k}</span>
            <span className={cn("block text-[1.125rem] font-medium tabular-nums", c)}>{v}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className={cn("t-caption text-ink-muted transition-opacity duration-500", s >= 7 ? "opacity-100" : "opacity-0")}>Imported. The same file again changes nothing.</span>
        <span className={cn("shrink-0 rounded-md px-3 py-1.5 t-caption font-semibold transition-colors duration-300", s >= 7 ? "bg-success-soft text-success-ink" : "bg-brand text-on-brand", s === 6 && "scale-95")}>
          {s >= 7 ? "Done" : "Commit 15 rows"}
        </span>
      </div>
    </Frame>
  );
}

function PlanScene() {
  const s = useSequence([600, 600, 600, 700, 900, 2600]);
  const steps = [
    { day: "Day 1", what: "Friendly reminder", via: "Email" },
    { day: "Day 7", what: "Gentle nudge", via: "Email" },
    { day: "Day 14", what: "Firm reminder", via: "WhatsApp" },
  ];
  return (
    <Frame title="Policy · Standard" meta="Settings › Policies">
      <ol className="relative grid min-w-0 grid-cols-1 gap-2 before:absolute before:top-4 before:bottom-4 before:left-[0.9rem] before:w-px before:bg-line">
        {steps.slice(0, Math.min(3, s + 1)).map((x, i) => (
          <li key={x.day} className={cn("feat-in relative grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-2 py-2.5 transition-colors duration-500", s >= 4 && i === 1 ? "border-brand bg-brand-soft/40" : "border-line bg-panel")}>
            <span className="z-10 grid size-5 place-items-center justify-self-center rounded-full border border-line-strong bg-panel t-caption text-ink-muted">{i + 1}</span>
            <span className="min-w-0">
              <span className="block t-body-sm text-ink">{x.what}</span>
              <span className="block t-caption text-ink-muted">{x.day} after due</span>
            </span>
            <span className="t-caption text-ink-muted">{x.via}</span>
          </li>
        ))}
      </ol>
      <dl className={cn("grid grid-cols-3 gap-2 t-caption transition-opacity duration-500", s >= 3 ? "opacity-100" : "opacity-0")}>
        {[
          ["Escalate after", "21 days"],
          ["Grace after a promise", "1 day"],
          ["Max a week", "3 messages"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-md bg-sunken px-3 py-2">
            <dt className="text-ink-muted">{k}</dt>
            <dd className="font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <div className={cn("flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 transition-all duration-500", s >= 4 ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>
        <CalendarDays strokeWidth={1.5} className="size-4 shrink-0 text-link" />
        <span className="min-w-0 truncate t-body-sm text-ink">INV-1042 next: gentle nudge, tomorrow 09:00</span>
      </div>
    </Frame>
  );
}

function ApproveScene() {
  const s = useSequence([1300, 900, 400, 1000, 2600]);
  return (
    <Frame title="Approvals" meta="1 waiting">
      <div className="grid gap-3 rounded-lg border border-line-strong p-4">
        <div className="flex items-center justify-between gap-3 t-caption text-ink-muted">
          <span className="flex min-w-0 items-center gap-2">
            <Mail strokeWidth={1.5} className="size-3.5 shrink-0" />
            <span className="truncate">To billing@customer-a.example</span>
          </span>
          <span className="shrink-0">Step: gentle nudge</span>
        </div>
        <p className="t-body-md font-medium text-ink">INV-1042 is 9 days overdue</p>
        <p className="t-body-sm leading-relaxed text-ink-muted">
          Hello, a quick reminder that $4,850.00 is still open. You can pay, or tell us when you will, from the link below. Thank you.
        </p>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          {s >= 4 ? <Status tone="ok">Sent once · 10:04</Status> : s === 3 ? <Status tone="busy">Checking again, then sending</Status> : <span className="t-caption text-ink-muted">Edit, reject or approve</span>}
          <span className={cn("relative shrink-0 overflow-hidden rounded-md px-4 py-1.5 t-caption font-semibold transition-all duration-200", s >= 3 ? "bg-success-soft text-success-ink" : "bg-brand text-on-brand", s === 2 && "scale-95")}>
            {s >= 3 ? "Approved" : "Approve"}
            {s === 2 ? <span className="feat-ripple absolute inset-0 rounded-md bg-panel/40" /> : null}
          </span>
        </div>
      </div>
      <p className="t-caption text-ink-muted">One approval covers exactly this one message.</p>
      <Cursor className={cn("right-10 bottom-[4.6rem] transition-all duration-700 ease-(--ease-standard)", s === 1 || s === 2 ? "translate-x-0 translate-y-0 opacity-100" : "translate-x-14 translate-y-12 opacity-0")} />
    </Frame>
  );
}

function SendScene() {
  const s = useSequence([500, 450, 450, 450, 450, 600, 2600]);
  const checks = ["Still unpaid: $4,850.00", "Customer has not opted out", "Outside quiet hours (10:04)", "Not a holiday", "Within this month's budget"];
  return (
    <Frame title="Send · INV-1042" meta="email">
      <ul className="grid min-w-0 grid-cols-1 gap-2">
        {checks.map((c, i) => (
          <li key={c} className={cn("flex items-center gap-2.5 rounded-md px-3 py-2 transition-all duration-300", s > i ? "bg-sunken opacity-100" : "opacity-40")}>
            <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border transition-colors duration-300", s > i ? "border-success-ink bg-success-soft text-success-ink" : "border-line-strong text-transparent")}>
              <Check className="size-3" />
            </span>
            <span className="min-w-0 truncate t-body-sm text-ink">{c}</span>
          </li>
        ))}
      </ul>
      <div className={cn("grid gap-1 rounded-lg border border-success-line bg-success-soft/40 px-4 py-3 transition-all duration-500", s >= 6 ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>
        <span className="flex items-center gap-2 t-body-sm font-medium text-ink">
          <BadgeCheck className="size-4 text-success-ink" /> Sent once
        </span>
        <span className="truncate font-mono text-[0.75rem] text-ink-muted">key INV-1042:day-7:email · never sent twice</span>
      </div>
    </Frame>
  );
}

function RespondScene() {
  const s = useSequence([1200, 800, 500, 700, 900, 2400]);
  return (
    <Frame title="Customer's private page" meta="no account needed">
      <div className="mx-auto grid w-full max-w-[19rem] min-w-0 grid-cols-1 gap-3 rounded-2xl border border-line-strong p-4">
        <span className="t-caption text-ink-muted">Demo business</span>
        <span className="t-body-md font-medium text-ink">INV-1042 · $4,850.00 due</span>
        {s < 4 ? (
          <>
            <span className="rounded-md bg-brand px-3 py-2 text-center t-body-sm font-semibold text-on-brand">Pay now</span>
            <span className={cn("rounded-md border px-3 py-2 text-center t-body-sm transition-colors duration-200", s >= 2 ? "border-brand bg-brand-soft text-brand-soft-ink" : "border-line-control text-ink")}>Tell us when you'll pay</span>
            <span className="rounded-md border border-line-control px-3 py-2 text-center t-body-sm text-ink">Upload proof</span>
          </>
        ) : (
          <div className="feat-in grid gap-2">
            <span className="t-caption text-ink-muted">I'll pay on</span>
            <span className="flex items-center justify-between rounded-md border border-brand px-3 py-2 t-body-sm text-ink">
              30 Nov 2026 <CalendarDays strokeWidth={1.5} className="size-4 text-ink-muted" />
            </span>
            <span className={cn("t-caption text-success-ink transition-opacity duration-500", s >= 5 ? "opacity-100" : "opacity-0")}>Thank you. Reminders pause until then.</span>
          </div>
        )}
        <span className="text-center t-caption text-ink-muted">Opt out of reminders</span>
      </div>
      <Cursor className={cn("left-1/2 top-[11.2rem] transition-all duration-700 ease-(--ease-standard)", s === 1 || s === 2 ? "translate-x-6 translate-y-0 opacity-100" : "translate-x-24 translate-y-16 opacity-0")} />
    </Frame>
  );
}

function ConfirmScene() {
  const s = useSequence([600, 650, 650, 650, 650, 2600]);
  const lines = [
    { icon: Lock, text: "POST /webhooks/payments/•••••• received", mono: true },
    { icon: ShieldCheck, text: "Stripe signature verified on the raw body" },
    { icon: Check, text: "Matched to our payment request for INV-1042" },
    { icon: Check, text: "Amount and currency match: $4,850.00 USD" },
    { icon: BadgeCheck, text: "Applied in one locked transaction" },
  ];
  return (
    <Frame title="Payment confirmation" meta="Stripe · your own account">
      <ul className="grid min-w-0 grid-cols-1 gap-2">
        {lines.slice(0, Math.min(lines.length, s + 1)).map((l) => (
          <li key={l.text} className="feat-in flex items-center gap-2.5 rounded-md border border-line px-3 py-2">
            <l.icon strokeWidth={1.5} className={cn("size-4 shrink-0", l.icon === BadgeCheck ? "text-success-ink" : "text-ink-muted")} />
            <span className={cn("min-w-0 truncate t-body-sm text-ink", l.mono && "font-mono text-[0.8125rem]")}>{l.text}</span>
          </li>
        ))}
      </ul>
      <div className={cn("flex items-center gap-2 rounded-lg bg-sunken px-3 py-2.5 transition-opacity duration-500", s >= 5 ? "opacity-100" : "opacity-0")}>
        <MessageCircle strokeWidth={1.5} className="size-4 shrink-0 text-ink-muted" />
        <span className="min-w-0 t-caption text-ink-muted">A reply saying “paid”, a screenshot or a redirect never confirms money.</span>
      </div>
    </Frame>
  );
}

function CloseScene() {
  const s = useSequence([900, 900, 700, 700, 2800]);
  const balance = useCount(s >= 1 ? 0 : 485_000, 900);
  const events = ["Payment confirmed · $4,850.00", "Invoice marked paid", "Receipt sent to the customer", "Reminders stopped"];
  return (
    <Frame title="INV-1042" meta="Customer A">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="block t-caption text-ink-muted">Balance</span>
          <span className="block text-[2rem] font-medium tracking-tight text-ink tabular-nums">{usd(balance)}</span>
        </div>
        <span className={cn("rounded-full px-3 py-1 t-caption font-semibold transition-colors duration-500", s >= 1 ? "bg-success-soft text-success-ink" : "bg-warning-soft text-warning-ink")}>{s >= 1 ? "Paid" : "Overdue"}</span>
      </div>
      <ol className="grid min-w-0 grid-cols-1 gap-0 border-l border-line pl-4">
        {events.slice(0, Math.min(events.length, s + 1)).map((e) => (
          <li key={e} className="feat-in relative py-1.5 t-body-sm text-ink before:absolute before:top-1/2 before:-left-[1.3rem] before:size-2 before:-translate-y-1/2 before:rounded-full before:bg-success-ink">
            {e}
          </li>
        ))}
      </ol>
      <div className={cn("flex items-center gap-2 t-caption text-ink-muted transition-opacity duration-500", s >= 4 ? "opacity-100" : "opacity-0")}>
        <RefreshCw strokeWidth={1.5} className="size-3.5" /> Loop closed. Received = applied + credit, checked for every receipt.
      </div>
    </Frame>
  );
}

const SCENES = [ImportScene, PlanScene, ApproveScene, SendScene, RespondScene, ConfirmScene, CloseScene] as const;

/* ---------- the section ---------- */

export function Steps() {
  const { ref, paused, setPaused, reduce, motion } = useMotionRoot<HTMLElement>();
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const advancing = motion.running && !hold;

  // Progress: elapsed time for the active step, drawn into its bar through element.style; advance at STEP_MS.
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
  }, [active]);
  useEffect(() => {
    const draw = () => bars.current.forEach((b, i) => b && (b.style.transform = `scaleX(${i === active ? Math.min(1, elapsed.current / STEP_MS) : i < active ? 1 : 0})`));
    draw();
    if (!advancing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      elapsed.current += t - last;
      last = t;
      if (elapsed.current >= STEP_MS) {
        setActive((a) => (a + 1) % SCENES.length);
        return;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [advancing, active]);

  const choose = (i: number, focus = false) => {
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = SCENES.length;
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    choose(next, true);
  };

  const Scene = SCENES[active] ?? ImportScene;
  const step = COPY.steps[active];

  return (
    <section
      ref={ref}
      aria-labelledby="how"
      className="border-t border-line"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
    >
      <div className="mx-auto grid max-w-(--content-max) gap-10 gutter pt-28 pb-24 md:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="how" tabIndex={-1} className="t-display-lg max-w-[20ch]">
            <span className="text-ink-muted">From import to paid</span>
            <br />
            <span className="text-ink">in seven steps</span>
          </h2>
          {!reduce ? (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="t-body-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              {paused ? "Play steps" : "Pause steps"}
            </button>
          ) : null}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div role="tablist" aria-label="Steps" aria-orientation="vertical" className="grid gap-1 lg:col-span-5">
            {COPY.steps.map((st, i) => {
              const on = i === active;
              return (
                <button
                  key={st.title}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`${id}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn("group relative grid gap-1.5 rounded-lg px-4 py-3 text-left transition-colors duration-200", on ? "bg-panel shadow-elev-1 ring-1 ring-line" : "hover:bg-panel/60")}
                >
                  <span className="flex items-baseline gap-3">
                    <span className={cn("t-caption tabular-nums transition-colors", on ? "text-link" : "text-ink-muted")}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("t-heading-sm transition-colors", on ? "text-ink" : "text-ink-muted group-hover:text-ink")}>{st.title}</span>
                  </span>
                  <span className="relative ml-9 block h-0.5 overflow-hidden rounded-full bg-track">
                    <span
                      ref={(el) => {
                        bars.current[i] = el;
                      }}
                      className="absolute inset-0 origin-left scale-x-0 rounded-full bg-brand"
                    />
                  </span>
                </button>
              );
            })}
          </div>

          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="grid min-w-0 gap-5 lg:col-span-7">
            <div className="grid gap-1.5">
              <p className="t-heading-md text-ink">{step?.title}</p>
              <p key={active} className="feat-pop t-body-md max-w-[60ch] text-ink-muted">
                {step?.body}
              </p>
            </div>
            <MotionCtx.Provider value={motion}>
              <div aria-hidden="true" className="select-none">
                <Scene key={active} />
              </div>
            </MotionCtx.Provider>
          </div>
        </div>
        <p className="t-caption text-ink-muted">Example data.</p>
      </div>
    </section>
  );
}

