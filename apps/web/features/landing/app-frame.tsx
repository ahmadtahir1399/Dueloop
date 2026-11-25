"use client";

// The product shown as itself: one app window in live HTML (landing hero; a still copy on sign-in/sign-up). With
// `live` it plays a loop of real Dueloop moments: a reminder goes out, the customer promises a date, a person
// approves the next reminder with one click, Stripe confirms a payment (totals and the week's chart move), and an
// invoice arrives through the API. Notifications slide in at the corner. Example data in US dollars. The window is
// decorative for assistive tech (aria-hidden; its one button is tabIndex -1); a visible button pauses it.
import { BadgeCheck, Bell, FileText, Hand, LayoutGrid, MessageCircle, Search, Upload, Users, Wallet } from "lucide-react";
import { cn } from "cn";
import { Cursor, MotionCtx, Status, useCount, useLoop, useMotionRoot, usd, type Tone } from "./motion";

interface Row {
  id: string;
  who: string;
  cents: number;
  tone: Tone;
  status: string;
  fresh?: boolean;
}

const BASE: Row[] = [
  { id: "INV-1042", who: "Customer A", cents: 485_000, tone: "warn", status: "Needs approval" },
  { id: "INV-1039", who: "Customer B", cents: 120_000, tone: "held", status: "Promised 30 Nov" },
  { id: "INV-1031", who: "Customer C", cents: 72_500, tone: "idle", status: "3 days late" },
  { id: "INV-1027", who: "Customer D", cents: 224_000, tone: "ok", status: "Paid" },
];

// One loop: [0] calm · [1] reminder to C · [2] C promises · [3] cursor on Approve · [4] click · [5] sent ·
// [6] Stripe confirms B · [7] API import · [8] hold.
const STEPS = [1600, 1700, 1700, 1000, 450, 1400, 1900, 1800, 2200] as const;

const TOAST: (null | { icon: typeof Bell; text: string })[] = [
  null,
  { icon: Bell, text: "Reminder sent to Customer C" },
  { icon: MessageCircle, text: "Customer C: “Paying on Friday”" },
  null,
  null,
  { icon: BadgeCheck, text: "INV-1042 approved, sent once" },
  { icon: Wallet, text: "Stripe confirmed $1,200.00" },
  { icon: Upload, text: "INV-1055 arrived from the API" },
  null,
];

function rowsAt(s: number): Row[] {
  const r = BASE.map((x) => ({ ...x }));
  const set = (id: string, tone: Tone, status: string) => {
    const x = r.find((y) => y.id === id);
    if (x) Object.assign(x, { tone, status });
  };
  if (s >= 1) set("INV-1031", "busy", "Sending reminder");
  if (s >= 2) set("INV-1031", "held", "Promised Fri");
  if (s >= 5) set("INV-1042", "ok", "Sent once · 10:04");
  if (s >= 6) set("INV-1039", "ok", "Paid · receipt sent");
  if (s >= 7) r.unshift({ id: "INV-1055", who: "Customer E", cents: 310_000, tone: "idle", status: "New · due in 14 days", fresh: true });
  return r.slice(0, 5);
}

const BARS = ["h-[38%]", "h-[55%]", "h-[30%]", "h-[62%]", "h-[48%]", "h-[70%]"] as const;

function Window() {
  const s = useLoop(STEPS);
  const rows = rowsAt(s);
  const open = useCount(rows.filter((r) => r.tone !== "ok").reduce((a, r) => a + r.cents, 0));
  const collected = useCount(224_000 + (s >= 6 ? 120_000 : 0));
  const waiting = s >= 5 ? 0 : 1;
  const toast = TOAST[s];
  const ToastIcon = toast?.icon ?? Bell;

  return (
    <div className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] overflow-hidden rounded-xl border border-line bg-panel text-left shadow-elev-3 select-none">
      <div className="grid content-start justify-items-center gap-4 border-r border-line bg-sunken py-4 text-ink-muted">
        <LayoutGrid strokeWidth={1.5} className="size-4 text-link" />
        <FileText strokeWidth={1.5} className="size-4" />
        <span className="relative">
          <Hand strokeWidth={1.5} className="size-4" />
          <span className={cn("absolute -top-1 -right-1.5 size-2 rounded-full bg-brand transition-opacity duration-300", waiting ? "opacity-100" : "opacity-0")} />
        </span>
        <Users strokeWidth={1.5} className="size-4" />
        <Wallet strokeWidth={1.5} className="size-4" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-3 border-b border-line px-5 py-3">
          <span className="t-body-sm font-semibold text-ink">Overview</span>
          <span className="hidden min-w-0 max-w-xs flex-1 items-center gap-2 rounded-md border border-line px-2.5 py-1.5 t-caption text-ink-muted sm:flex">
            <Search strokeWidth={1.5} className="size-3.5 shrink-0" /> <span className="truncate">Search invoices</span>
          </span>
          <Status tone="ok" className="ml-auto shrink-0">
            Sending on
          </Status>
        </div>

        <div className="grid grid-cols-3 border-b border-line">
          <div className="grid gap-1 px-5 py-4">
            <span className="t-caption text-ink-muted">Open balance</span>
            <span className="text-[1.0625rem] font-semibold text-ink tabular-nums">{usd(open)}</span>
          </div>
          <div className="grid gap-1 border-l border-line px-5 py-4">
            <span className="t-caption text-ink-muted">Collected this month</span>
            <span className={cn("text-[1.0625rem] font-semibold tabular-nums transition-colors duration-500", s === 6 ? "text-success-ink" : "text-ink")}>{usd(collected)}</span>
          </div>
          <div className="grid gap-1 border-l border-line px-5 py-4">
            <span className="t-caption text-ink-muted">Waiting for you</span>
            <span className="text-[1.0625rem] font-semibold text-ink tabular-nums">{waiting ? "1 approval" : "Nothing"}</span>
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_10rem] border-b border-line max-md:grid-cols-1">
          <ul className="min-w-0 divide-y divide-line">
            {rows.map((r) => (
              <li
                key={r.id}
                className={cn(
                  "relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-3.5 transition-colors duration-500",
                  r.fresh && "feat-in bg-brand-soft/40",
                  r.tone === "busy" && "bg-brand-soft/40",
                  r.id === "INV-1039" && s === 6 && "bg-success-soft/50",
                )}
              >
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2 t-body-sm">
                    <span className="font-semibold text-ink">{r.id}</span>
                    <span className="truncate text-ink-muted">{r.who}</span>
                  </span>
                  <Status tone={r.tone} className="mt-0.5">
                    {r.status}
                  </Status>
                </span>
                {r.id === "INV-1042" && s < 5 ? (
                  <span className={cn("relative overflow-hidden rounded-md bg-brand px-3 py-1.5 t-caption font-semibold text-on-brand transition-transform duration-150", s === 4 && "scale-95")}>
                    Approve
                    {s === 4 ? <span className="feat-ripple absolute inset-0 rounded-md bg-panel/40" /> : null}
                  </span>
                ) : (
                  <span className="t-body-sm text-ink tabular-nums">{usd(r.cents)}</span>
                )}
              </li>
            ))}
          </ul>
          <div className="grid content-end gap-3 border-l border-line p-5 max-md:hidden">
            <span className="t-caption text-ink-muted">Last 7 days</span>
            <div className="flex h-24 items-end gap-1.5">
              {BARS.map((h, i) => (
                <span key={i} className={cn("w-full rounded-sm bg-track", h)} />
              ))}
              <span className={cn("w-full rounded-sm bg-brand transition-[height] duration-700 ease-(--ease-standard)", s >= 6 ? "h-[92%]" : "h-[45%]")} />
            </div>
          </div>
        </div>

        <div className="flex min-h-11 items-center px-5 py-2.5 t-caption text-ink-muted">Checked again right before every send: balance, consent, quiet hours, budget.</div>
      </div>

      <div className={cn("absolute right-3 bottom-12 flex max-w-[16rem] items-center gap-2.5 rounded-lg border border-line bg-panel px-3 py-2.5 shadow-elev-3 transition-all duration-400 ease-(--ease-standard)", toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}>
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-sunken text-ink">
          <ToastIcon strokeWidth={1.5} className="size-3.5" />
        </span>
        <span key={s} className="feat-pop min-w-0 truncate t-caption text-ink">
          {toast?.text ?? ""}
        </span>
      </div>

      <Cursor
        className={cn(
          "top-[9.7rem] right-7 transition-all duration-700 ease-(--ease-standard) md:right-[11.4rem]",
          s === 3 || s === 4 ? "translate-x-0 translate-y-0 opacity-100" : "translate-x-16 translate-y-16 opacity-0",
        )}
      />
    </div>
  );
}

export function AppFrame({ live = false, className }: { live?: boolean; className?: string }) {
  const { ref, paused, setPaused, reduce, motion } = useMotionRoot<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("grid gap-3", className)}>
      <MotionCtx.Provider value={live ? motion : { running: false, still: true }}>
        <div aria-hidden="true">
          <Window />
        </div>
      </MotionCtx.Provider>
      {live && !reduce ? (
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="justify-self-center t-caption font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline">
          {paused ? "Play demo" : "Pause demo"}
        </button>
      ) : null}
    </div>
  );
}

