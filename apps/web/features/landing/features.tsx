"use client";

// Feature grid (landing, 2026-11-25, v2): each card is a small working piece of the app, driven by real state
// changes (a running clock, a queue that drains, rows that arrive, text that is typed), not by looping decoration.
// Text is a title and one short line. Motion stops off screen, with the section's Pause button, and under reduced
// motion, where each scene shows its final, settled frame. Everything is decorative for assistive tech
// (aria-hidden; buttons inside are tabIndex -1) and uses example data in US dollars. No style attributes: every
// changing position or width comes from a fixed set of classes (the nonce-only CSP blocks inline styles).
import { BadgeCheck, CalendarClock, Check, CreditCard, FileSpreadsheet, Hand, Loader2, MessagesSquare, MoonStar, Power, Scale, Sparkles, Sun } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { cn } from "cn";

/* ---------- motion plumbing ---------- */

interface Motion {
  running: boolean;
  still: boolean;
}
const MotionCtx = createContext<Motion>({ running: false, still: true });

/** Steps through `durations` (ms each) in a loop while running; holds while paused; `still` returns the last step. */
function useLoop(durations: readonly number[]): number {
  const { running, still } = useContext(MotionCtx);
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (still || !running) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % durations.length), durations[step] ?? 1000);
    return () => window.clearTimeout(id);
  }, [step, running, still, durations]);
  return still ? durations.length - 1 : step;
}

/** A number that eases to its target (count-up), or jumps when motion is still. */
function useCount(target: number, ms = 700): number {
  const { still } = useContext(MotionCtx);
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
const usd = (cents: number) => USD.format(cents / 100);

/* ---------- shared bits ---------- */

type Tone = "idle" | "busy" | "ok" | "held" | "warn";
const PILL: Record<Tone, string> = {
  idle: "text-ink-muted",
  busy: "text-link",
  ok: "text-success-ink",
  held: "text-info-ink",
  warn: "text-warning-ink",
};
const DOT: Record<Tone, string> = {
  idle: "bg-ink-muted",
  busy: "bg-link",
  ok: "bg-success-ink",
  held: "bg-info-ink",
  warn: "bg-warning-ink",
};

function Status({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5 t-caption font-medium transition-colors duration-300", PILL[tone])}>
      {tone === "busy" ? <Loader2 className="size-3 shrink-0 animate-spin motion-reduce:animate-none" /> : <span className={cn("size-1.5 shrink-0 rounded-full transition-colors duration-300", DOT[tone])} />}
      {children}
    </span>
  );
}

function Card({ icon: Icon, title, line, className, children }: { icon: typeof CalendarClock; title: string; line: string; className?: string; children: React.ReactNode }) {
  return (
    <li className={cn("feat-card group relative flex flex-col overflow-hidden rounded-xl border border-line bg-panel", className)}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-6 pt-6">
        <h3 className="flex items-center gap-2 t-heading-md text-ink">
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-[18px] shrink-0 translate-y-[2px]" />
          {title}
        </h3>
        <p className="t-body-sm text-ink-muted">{line}</p>
      </div>
      <div aria-hidden="true" className="relative flex min-w-0 flex-1 flex-col justify-center px-6 pt-5 pb-6 select-none">
        {children}
      </div>
    </li>
  );
}

/* ---------- 1. Reminders: a clock runs, sends go out, quiet hours hold the next one until morning ---------- */

const R_STEPS = [1500, 1200, 1300, 1300, 1700, 1100, 1300, 1500, 2600] as const;
const R_CLOCK = ["19:52", "19:54", "19:55", "19:58", "20:00", "02:30", "09:00", "09:01", "09:01"] as const;
const R_MARK = ["left-[82%]", "left-[82.5%]", "left-[82.6%]", "left-[83%]", "left-[83.4%]", "left-[10%]", "left-[37.5%]", "left-[37.6%]", "left-[37.6%]"] as const;

function ReminderScene() {
  const s = useLoop(R_STEPS);
  const night = s >= 4 && s <= 5;
  const rows: { inv: string; who: string; step: string; tone: Tone; label: string }[] = [
    {
      inv: "INV-1042",
      who: "Day 7 · gentle nudge",
      step: "email",
      ...(s === 0 ? { tone: "idle" as Tone, label: "Queued" } : s === 1 ? { tone: "busy" as Tone, label: "Sending" } : { tone: "ok" as Tone, label: "Sent 19:55" }),
    },
    {
      inv: "INV-1039",
      who: "Day 1 · friendly reminder",
      step: "email",
      ...(s <= 1 ? { tone: "idle" as Tone, label: "Queued" } : s === 2 ? { tone: "busy" as Tone, label: "Sending" } : { tone: "ok" as Tone, label: "Sent 19:58" }),
    },
    {
      inv: "INV-1031",
      who: "Day 14 · firm reminder",
      step: "WhatsApp",
      ...(s <= 2 ? { tone: "idle" as Tone, label: "Queued" } : s <= 5 ? { tone: "held" as Tone, label: "Held until 09:00" } : s === 6 ? { tone: "busy" as Tone, label: "Sending" } : { tone: "ok" as Tone, label: "Sent 09:01" }),
    },
  ];
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div className={cn("relative overflow-hidden rounded-lg border border-line p-4 transition-colors duration-700", night ? "bg-inverse text-ink-inverse" : "bg-sunken")}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            {night ? <MoonStar strokeWidth={1.5} className="size-4" /> : <Sun strokeWidth={1.5} className="size-4 text-warning-ink" />}
            <span className={cn("t-caption", night ? "text-ink-inverse-muted" : "text-ink-muted")}>{night ? "Quiet hours · nothing is sent" : "Send window open"}</span>
          </span>
          <span key={R_CLOCK[s]} className="feat-pop text-[1.5rem] font-medium tracking-tight tabular-nums">
            {R_CLOCK[s]}
          </span>
        </div>
        <div className="relative mt-4 h-2 rounded-full bg-track">
          <span className="absolute inset-y-0 left-0 w-[37.5%] rounded-l-full bg-inverse/30" />
          <span className="absolute inset-y-0 right-0 w-[16.7%] rounded-r-full bg-inverse/30" />
          <span className={cn("absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-panel bg-brand shadow-elev-1 transition-[left] duration-700 ease-(--ease-standard)", R_MARK[s], s === 5 && "transition-none")} />
        </div>
        <div className={cn("mt-1.5 flex justify-between t-caption tabular-nums", night ? "text-ink-inverse-muted" : "text-ink-muted")}>
          <span>00:00</span>
          <span>09:00</span>
          <span>20:00</span>
          <span>24:00</span>
        </div>
      </div>
      <ul className="divide-y divide-line rounded-lg border border-line">
        {rows.map((r) => (
          <li key={r.inv} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors duration-500", r.tone === "busy" && "bg-brand-soft/50")}>
            <span className="min-w-0">
              <span className="block t-body-sm font-medium text-ink">{r.inv}</span>
              <span className="block truncate t-caption text-ink-muted">
                {r.who} · {r.step}
              </span>
            </span>
            <Status tone={r.tone}>{r.label}</Status>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 t-caption text-ink-muted">
        <span>INV-1042: 2 of 3 messages this week</span>
        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-track">
          <span className={cn("block h-full rounded-full bg-brand transition-[width] duration-700", s >= 2 ? "w-2/3" : "w-1/3")} />
        </span>
      </div>
    </div>
  );
}

/* ---------- 2. Approvals: read the email, click Approve, it sends once, the next one slides in ---------- */

const A_STEPS = [1600, 900, 450, 1000, 1300, 700] as const;
const A_QUEUE = [
  { inv: "INV-1042", to: "billing@customer-a.example", amt: "$4,850.00", days: 9 },
  { inv: "INV-1031", to: "accounts@customer-c.example", amt: "$725.00", days: 14 },
  { inv: "INV-1027", to: "finance@customer-d.example", amt: "$2,240.00", days: 6 },
] as const;

function ApprovalScene() {
  const s = useLoop(A_STEPS);
  const [n, setN] = useState(0);
  const prev = useRef(s);
  useEffect(() => {
    if (prev.current === A_STEPS.length - 1 && s === 0) setN((x) => (x + 1) % A_QUEUE.length);
    prev.current = s;
  }, [s]);
  const m = A_QUEUE[n] ?? A_QUEUE[0];
  const leaving = s === 5;
  return (
    <div className="relative">
      <div className="absolute inset-x-3 -bottom-2 h-full rounded-lg border border-line bg-sunken" />
      <div key={m.inv} className={cn("feat-in relative grid min-w-0 grid-cols-1 gap-3 rounded-lg border border-line-strong bg-panel p-4 transition-all duration-500", leaving && "-translate-y-3 opacity-0")}>
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate t-caption text-ink-muted">To {m.to}</span>
          <span className="shrink-0 t-caption text-ink-muted">Email</span>
        </div>
        <p className="t-body-sm font-medium text-ink">
          {m.inv} is {m.days} days overdue
        </p>
        <p className="t-caption leading-relaxed text-ink-muted">
          Hello, a quick reminder that {m.amt} is still open. You can pay or tell us a date from the link below.
        </p>
        <div className="flex items-center justify-between">
          {s >= 4 ? (
            <Status tone="ok">Sent once · 10:04</Status>
          ) : s === 3 ? (
            <Status tone="busy">Checking, then sending</Status>
          ) : (
            <span className="t-caption text-ink-muted">Waiting for you</span>
          )}
          <span className={cn("relative overflow-hidden rounded-md px-3 py-1.5 t-caption font-semibold transition-all duration-200", s >= 3 ? "bg-success-soft text-success-ink" : "bg-brand text-on-brand", s === 2 && "scale-95")}>
            {s >= 3 ? <Check className="size-3.5" /> : "Approve"}
            {s === 2 ? <span className="feat-ripple absolute inset-0 rounded-md bg-panel/40" /> : null}
          </span>
        </div>
      </div>
      <svg
        className={cn(
          "pointer-events-none absolute right-6 bottom-3 size-5 text-ink transition-all duration-700 ease-(--ease-standard)",
          s === 0 || s >= 4 ? "translate-x-12 translate-y-10 opacity-0" : "translate-x-0 translate-y-0 opacity-100",
        )}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M5 3l14 8-6 1.5L10 19z" className="fill-panel" />
      </svg>
    </div>
  );
}

/* ---------- 3. Stop-all switch: the queue drains while sending, freezes when paused, drains again ---------- */

function KillSwitchScene() {
  const { running, still } = useContext(MotionCtx);
  const [on, setOn] = useState(true);
  const [queued, setQueued] = useState(12);
  useEffect(() => {
    if (still || !running) return;
    const flip = window.setInterval(() => setOn((o) => !o), 3600);
    return () => window.clearInterval(flip);
  }, [running, still]);
  useEffect(() => {
    if (still || !running || !on) return;
    const t = window.setInterval(() => setQueued((q) => (q <= 2 ? 12 : q - 1)), 420);
    return () => window.clearInterval(t);
  }, [running, still, on]);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div className="flex items-center justify-between rounded-lg border border-line bg-sunken px-4 py-3">
        <span className="grid">
          <span className="t-body-sm font-medium text-ink">{on ? "Sending" : "All sending paused"}</span>
          <span className="t-caption text-ink-muted tabular-nums">{on ? `${queued} in the queue` : `${queued} held, nothing lost`}</span>
        </span>
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOn((o) => !o)}
          className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300", on ? "bg-brand" : "bg-warning-ink")}
        >
          <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-panel shadow-elev-1 transition-transform duration-300 ease-(--ease-standard)", on ? "translate-x-5" : "translate-x-0")} />
        </button>
      </div>
      <div className="flex gap-1">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={cn("h-6 flex-1 rounded-sm transition-colors duration-300", i < queued ? (on ? "bg-brand/70" : "bg-warning-line") : "bg-track")} />
        ))}
      </div>
      <code className="block w-fit max-w-full truncate rounded-md border border-line px-2.5 py-1 font-mono text-[0.75rem] text-ink-muted">
        $ pnpm <span className="text-link">tenant pause</span> --global
      </code>
    </div>
  );
}

/* ---------- 4. Ledger: a payment arrives, the split counts up, a receipt goes out ---------- */

const L_STEPS = [1400, 900, 1500, 1300, 2400] as const;

function LedgerScene() {
  const s = useLoop(L_STEPS);
  const received = useCount(s >= 2 ? 485_000 : 0);
  const applied = useCount(s >= 2 ? 450_000 : 0);
  const credit = useCount(s >= 3 ? 35_000 : 0);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <div className={cn("flex items-center justify-between rounded-lg border px-4 py-3 transition-all duration-500", s >= 1 ? "border-success-line bg-success-soft/40" : "border-dashed border-line-strong")}>
        <span className="flex items-center gap-2 t-body-sm text-ink">
          {s >= 1 ? <BadgeCheck className="size-4 text-success-ink" /> : <Loader2 className="size-4 animate-spin text-ink-muted motion-reduce:animate-none" />}
          {s >= 1 ? "Stripe confirmed a payment" : "Waiting for a payment"}
        </span>
        <span className="t-body-sm font-medium text-ink tabular-nums">{s >= 1 ? "$4,850.00" : ""}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-end gap-2 tabular-nums">
        <span className="grid">
          <span className="t-caption text-ink-muted">Received</span>
          <span className="text-[1.125rem] font-medium text-ink">{usd(received)}</span>
        </span>
        <span className="pb-0.5 text-ink-muted">=</span>
        <span className="grid">
          <span className="t-caption text-ink-muted">Applied</span>
          <span className="text-[1.125rem] font-medium text-ink">{usd(applied)}</span>
        </span>
        <span className="pb-0.5 text-ink-muted">+</span>
        <span className="grid">
          <span className="t-caption text-ink-muted">Credit</span>
          <span className="text-[1.125rem] font-medium text-ink">{usd(credit)}</span>
        </span>
      </div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-track">
        <span className={cn("h-full bg-brand transition-[width] duration-700 ease-(--ease-standard)", s >= 2 ? "w-[92.8%]" : "w-0")} />
        <span className={cn("h-full bg-link transition-[width] duration-700 ease-(--ease-standard)", s >= 3 ? "w-[7.2%]" : "w-0")} />
      </div>
      <div className="flex min-h-5 items-center justify-between t-caption">
        <span className={cn("transition-opacity duration-500", s >= 3 ? "text-success-ink opacity-100" : "opacity-0")}>
          <Check className="mr-1 inline size-3.5" />
          Balanced. Invoice paid, receipt sent.
        </span>
        <span className={cn("text-ink-muted transition-opacity duration-500", s >= 3 ? "opacity-100" : "opacity-0")}>Credit: a task for a person</span>
      </div>
    </div>
  );
}

/* ---------- 5. Import: a CSV drops in, rows stream into invoices, one is flagged, re-import changes nothing ---------- */

const I_STEPS = [900, 600, 600, 600, 600, 700, 1300, 1800] as const;
const I_ROWS = [
  { row: 2, inv: "INV-1042", amt: "$4,850.00", ok: true },
  { row: 3, inv: "INV-1039", amt: "$1,200.00", ok: true },
  { row: 4, inv: "INV-1031", amt: "$725.00", ok: true },
  { row: 5, inv: "INV-1027", amt: "Missing due date", ok: false },
] as const;

function ImportScene() {
  const s = useLoop(I_STEPS);
  const shown = Math.max(0, Math.min(I_ROWS.length, s - 1));
  const done = s >= 6;
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <div className="feat-in flex items-center justify-between gap-3 rounded-lg border border-line bg-sunken px-3 py-2.5">
        <span className="flex min-w-0 items-center gap-2 t-body-sm text-ink">
          <FileSpreadsheet strokeWidth={1.5} className="size-4 shrink-0 text-ink-muted" />
          <span className="truncate">invoices-november.csv</span>
        </span>
        <span className="t-caption text-ink-muted tabular-nums">{done ? "Done" : `${shown}/4`}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-track">
        <span className={cn("block h-full rounded-full bg-brand transition-[width] duration-500", ["w-0", "w-[8%]", "w-1/4", "w-1/2", "w-3/4", "w-full", "w-full", "w-full"][s])} />
      </div>
      <ul className="grid min-w-0 grid-cols-1 min-h-[9.5rem] content-start gap-1.5">
        {I_ROWS.slice(0, shown).map((r) => (
          <li key={r.row} className={cn("feat-in flex items-center justify-between gap-3 rounded-md px-3 py-2", r.ok ? "bg-sunken/60" : "bg-warning-soft/50")}>
            <span className="flex items-center gap-2 t-caption text-ink-muted">
              <span className="font-mono">row {r.row}</span>
              <span className="text-ink">{r.inv}</span>
            </span>
            <span className={cn("t-caption whitespace-nowrap tabular-nums", r.ok ? "text-ink" : "text-warning-ink")}>{r.amt}</span>
          </li>
        ))}
      </ul>
      <div className="flex min-h-6 items-center justify-between t-caption">
        <span className={cn("text-ink transition-opacity duration-500", done ? "opacity-100" : "opacity-0")}>3 imported · 1 to fix</span>
        <span className={cn("rounded-md border border-line px-2 py-0.5 text-ink-muted transition-opacity duration-500", s >= 7 ? "opacity-100" : "opacity-0")}>Import again: 0 changes</span>
      </div>
    </div>
  );
}

/* ---------- 6. Replies: the customer types, the AI reads, the rules check, a promise is recorded ---------- */

const MESSAGE = "Sorry for the delay, I'll pay on the 30th.";
const P_STEPS = [2300, 1000, 650, 650, 650, 2600] as const;

function ReplyScene() {
  const s = useLoop(P_STEPS);
  const { running, still } = useContext(MotionCtx);
  const [chars, setChars] = useState(still ? MESSAGE.length : 0);
  useEffect(() => {
    if (still) {
      setChars(MESSAGE.length);
      return;
    }
    if (s !== 0) {
      setChars(MESSAGE.length);
      return;
    }
    setChars(0);
    if (!running) return;
    const t = window.setInterval(() => setChars((c) => (c >= MESSAGE.length ? c : c + 1)), 45);
    return () => window.clearInterval(t);
  }, [s, running, still]);
  const checks = ["Sender verified by WhatsApp", "Date within 90 days", "Invoice is overdue"];
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <div className="max-w-[92%] rounded-lg rounded-bl-sm border border-line bg-sunken px-3.5 py-2.5">
        <p className="min-h-5 t-body-sm text-ink">
          {MESSAGE.slice(0, chars)}
          {s === 0 && chars < MESSAGE.length ? <span className="feat-caret ml-px inline-block h-4 w-px translate-y-0.5 bg-ink" /> : null}
        </p>
        <p className="mt-1 t-caption text-ink-muted">Customer B · WhatsApp</p>
      </div>
      <div className={cn("ml-6 grid gap-2 rounded-lg border px-3.5 py-3 transition-all duration-500", s >= 1 ? "border-line-strong bg-panel opacity-100" : "border-transparent opacity-0")}>
        <span className="flex items-center gap-2 t-caption text-ink-muted">
          <Sparkles strokeWidth={1.5} className={cn("size-3.5", s === 1 && "animate-pulse")} />
          {s === 1 ? "Reading the reply" : "Suggests: promise to pay on 30 Nov"}
        </span>
        <ul className="grid min-w-0 grid-cols-1 gap-1">
          {checks.map((c, i) => (
            <li key={c} className={cn("flex items-center gap-1.5 t-caption transition-all duration-300", s >= i + 2 ? "text-ink opacity-100" : "text-ink-muted opacity-40")}>
              <Check className={cn("size-3.5 transition-colors duration-300", s >= i + 2 ? "text-success-ink" : "text-ink-muted")} />
              {c}
            </li>
          ))}
        </ul>
        <span className={cn("transition-opacity duration-500", s >= 5 ? "opacity-100" : "opacity-0")}>
          <Status tone="ok">Promise recorded · reminders paused to 30 Nov</Status>
        </span>
      </div>
    </div>
  );
}

/* ---------- 7. Payments: a live feed; confirmed money adds up, a claim waits for a person ---------- */

const FEED = [
  { what: "Stripe confirmed", inv: "INV-1039", cents: 120_000, tone: "ok" as Tone },
  { what: "Bank transfer recorded", inv: "INV-1031", cents: 72_500, tone: "ok" as Tone },
  { what: "“Already paid” reply", inv: "INV-1050", cents: 0, tone: "warn" as Tone },
  { what: "Stripe confirmed", inv: "INV-1042", cents: 485_000, tone: "ok" as Tone },
  { what: "Proof uploaded", inv: "INV-1027", cents: 0, tone: "idle" as Tone },
  { what: "Stripe confirmed", inv: "INV-1019", cents: 98_000, tone: "ok" as Tone },
];

function PaymentScene() {
  const { running, still } = useContext(MotionCtx);
  const [count, setCount] = useState(still ? FEED.length : 3);
  useEffect(() => {
    if (still || !running) return;
    const t = window.setInterval(() => setCount((c) => (c >= FEED.length + 2 ? 3 : c + 1)), 1900);
    return () => window.clearInterval(t);
  }, [running, still]);
  const n = Math.min(count, FEED.length);
  const items = FEED.slice(0, n).reverse().slice(0, 4);
  const total = useCount(FEED.slice(0, n).reduce((s, x) => s + x.cents, 0));
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3">
      <div className="flex items-baseline justify-between">
        <span className="t-caption text-ink-muted">Collected today</span>
        <span className="text-[1.5rem] font-medium tracking-tight text-ink tabular-nums">{usd(total)}</span>
      </div>
      <ul className="grid min-w-0 grid-cols-1 min-h-[11.5rem] content-start gap-1.5">
        {items.map((it, i) => (
          <li key={`${it.inv}-${n}-${i === 0 ? "new" : "old"}`} className={cn("flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2", i === 0 && "feat-in border-line-strong")}>
            <span className="min-w-0">
              <span className="block truncate t-body-sm text-ink">{it.what}</span>
              <span className="block t-caption text-ink-muted">{it.inv}</span>
            </span>
            {it.cents ? <span className="t-body-sm font-medium text-success-ink tabular-nums">+{usd(it.cents)}</span> : <Status tone={it.tone}>{it.tone === "warn" ? "A person checks" : "To check"}</Status>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- the section ---------- */

export function Features() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    const el = ref.current;
    if (!el) return () => mq.removeEventListener("change", on);
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", on);
    };
  }, []);

  return (
    <MotionCtx.Provider value={{ running: inView && !paused && !reduce, still: reduce }}>
      <section ref={ref} id="features" aria-labelledby="features-h" data-paused={paused} className="feat-grid mx-auto grid max-w-(--content-max) gap-10 gutter pt-28 pb-20 md:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="features-h" tabIndex={-1} className="t-display-lg max-w-[22ch]">
            <span className="text-ink-muted">Follow-up, handled</span>
            <br />
            <span className="text-ink">from first reminder to receipt</span>
          </h2>
          {!reduce ? (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="t-body-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline">
              {paused ? "Play animations" : "Pause animations"}
            </button>
          ) : null}
        </div>
        <ul className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
          <Card icon={CalendarClock} title="Reminders" line="Sent on schedule, never at night." className="md:col-span-2 lg:col-span-6 lg:row-span-2">
            <ReminderScene />
          </Card>
          <Card icon={Hand} title="Approvals" line="One click, one message." className="lg:col-span-3">
            <ApprovalScene />
          </Card>
          <Card icon={Power} title="Stop-all switch" line="Pause everything at once." className="lg:col-span-3">
            <KillSwitchScene />
          </Card>
          <Card icon={Scale} title="Ledger" line="Every receipt balances." className="md:col-span-2 lg:col-span-6">
            <LedgerScene />
          </Card>
          <Card icon={FileSpreadsheet} title="Import" line="CSV in, invoices out." className="lg:col-span-4">
            <ImportScene />
          </Card>
          <Card icon={MessagesSquare} title="Replies" line="AI suggests, rules decide." className="lg:col-span-4">
            <ReplyScene />
          </Card>
          <Card icon={CreditCard} title="Payments" line="Only confirmed money counts." className="md:col-span-2 lg:col-span-4">
            <PaymentScene />
          </Card>
        </ul>
        <p className="t-caption text-ink-muted">Example data.</p>
      </section>
    </MotionCtx.Provider>
  );
}
