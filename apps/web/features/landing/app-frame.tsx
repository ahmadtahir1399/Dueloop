"use client";

// The product, shown as itself: one flat app window in live HTML (landing hero, sign-in/sign-up panel). With `live`
// it plays a short loop of real Dueloop moments (reminder sent, reply, promise, Stripe confirmation, proof waiting
// for a person) and the Approve button works; a visible Pause button stops the loop (anything that keeps moving gets
// one). Example data. The window itself is decorative for assistive tech (aria-hidden; its one button is tabIndex -1).
// No tilt, glow or floating layers.
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

type Status = "overdue" | "reminded" | "promised" | "paid" | "checking" | "approval";
interface Row {
  id: string;
  who: string;
  amount: number;
  status: Status;
  note: string;
}

const START: Row[] = [
  { id: "INV-1042", who: "Customer A", amount: 485_000, status: "approval", note: "Firm reminder waits for you" },
  { id: "INV-1039", who: "Customer B", amount: 120_000, status: "promised", note: "Promised for 30 Nov" },
  { id: "INV-1031", who: "Customer C", amount: 72_500, status: "overdue", note: "3 days late" },
  { id: "INV-1027", who: "Customer D", amount: 224_000, status: "paid", note: "Receipt sent" },
];
const START_COLLECTED = 224_000;

const set = (rows: Row[], id: string, status: Status, note: string) => rows.map((r) => (r.id === id ? { ...r, status, note } : r));

interface Beat {
  text: string;
  apply: (rows: Row[]) => Row[];
  collected?: number;
}
const BEATS: Beat[] = [
  { text: "Reminder sent to Customer C by email", apply: (r) => set(r, "INV-1031", "reminded", "Reminded at 10:02") },
  { text: "Customer C replied: “Paying on Friday”", apply: (r) => r },
  { text: "Promise recorded for Friday; reminders pause", apply: (r) => set(r, "INV-1031", "promised", "Promised for Friday") },
  { text: "Stripe confirmed $1,200.00 from Customer B", apply: (r) => set(r, "INV-1039", "paid", "Receipt sent"), collected: 120_000 },
];

const STATUS: Record<Status, { label: string; dot: string }> = {
  overdue: { label: "Overdue", dot: "bg-warning-ink" },
  reminded: { label: "Reminded", dot: "bg-info-ink" },
  promised: { label: "Promised", dot: "bg-brand" },
  paid: { label: "Paid", dot: "bg-success-ink" },
  checking: { label: "Checking", dot: "bg-ink-muted" },
  approval: { label: "Needs approval", dot: "bg-warning-ink" },
};

/** Amounts are integer cents (minor units), formatted as US dollars. */
const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const usd = (cents: number) => USD.format(cents / 100);

export function AppFrame({ live = false, className }: { live?: boolean; className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>(START);
  const [collected, setCollected] = useState(START_COLLECTED);
  const [beat, setBeat] = useState(-1);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!live || paused || !visible) return;
    const id = window.setTimeout(() => {
      const next = beat + 1;
      if (next >= BEATS.length + 1) {
        setRows(START);
        setCollected(START_COLLECTED);
        setBeat(-1);
        return;
      }
      const b = BEATS[next];
      if (b) {
        setRows((r) => b.apply(r));
        if (b.collected) setCollected((c) => c + (b.collected ?? 0));
      }
      setBeat(next);
    }, 3200);
    return () => window.clearTimeout(id);
  }, [beat, live, paused, visible]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !live) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting && document.visibilityState === "visible"));
    io.observe(el);
    return () => io.disconnect();
  }, [live]);

  const approve = () => setRows((r) => set(r, "INV-1042", "reminded", "Approved; sent once at 10:04"));
  const event = beat >= 0 ? BEATS[beat]?.text : null;
  const open = rows.filter((r) => r.status !== "paid").reduce((s, r) => s + r.amount, 0);
  const waiting = rows.filter((r) => r.status === "approval").length;

  return (
    <div ref={wrap} className={cn("grid gap-3", className)}>
      <div aria-hidden="true" className="overflow-hidden rounded-xl border border-line bg-panel text-left select-none">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="t-body-sm font-semibold text-ink">Overview</span>
          <span className="t-caption text-ink-muted">Demo business · USD</span>
          <span className="ml-auto t-caption text-ink-muted">Sending on</span>
        </div>
        <div className="grid grid-cols-3 border-b border-line">
          {[
            { k: "Open balance", v: usd(open) },
            { k: "Collected this month", v: usd(collected) },
            { k: "Waiting for you", v: `${waiting} approval${waiting === 1 ? "" : "s"}` },
          ].map((m, i) => (
            <div key={m.k} className={cn("grid gap-1 px-4 py-3", i > 0 && "border-l border-line")}>
              <span className="t-caption text-ink-muted">{m.k}</span>
              <span className="text-[1.0625rem] font-semibold text-ink tabular-nums">{m.v}</span>
            </div>
          ))}
        </div>
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
              <span className="min-w-0">
                <span className="flex items-center gap-2 t-body-sm text-ink">
                  <span className="font-semibold">{r.id}</span>
                  <span className="text-ink-muted">{r.who}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 t-caption text-ink-muted">
                  <span className={cn("size-1.5 rounded-full", STATUS[r.status].dot)} />
                  {STATUS[r.status].label} · {r.note}
                </span>
              </span>
              {r.status === "approval" ? (
                <button type="button" tabIndex={-1} onClick={approve} className="press rounded-md bg-brand px-3 py-1.5 t-caption font-semibold text-on-brand hover:bg-brand-hover">
                  Approve
                </button>
              ) : (
                <span className="t-body-sm text-ink tabular-nums">{usd(r.amount)}</span>
              )}
            </li>
          ))}
        </ul>
        <div className="flex min-h-11 items-center border-t border-line bg-sunken px-4 py-2.5 t-caption text-ink-2">
          <span key={beat} className="device-pop">{event ?? "Watching 4 invoices. Next check at 09:00."}</span>
        </div>
      </div>
      {live ? (
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} className="justify-self-start t-caption font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline">
          {paused ? "Play demo" : "Pause demo"}
        </button>
      ) : null}
    </div>
  );
}
