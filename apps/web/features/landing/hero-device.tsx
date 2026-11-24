"use client";

// Hero "device" (2026-11-24): a small, working mock of the Dueloop app in CSS 3D. Layers sit at different depths
// (translateZ) inside one preserve-3d stage that tilts toward the pointer (damped, rAF) and sways slowly when idle.
// It plays a short loop of real Dueloop moments (reminder sent → reply → promise → payment confirmed → proof waits for
// a person) and the Approve button works. Everything is example data. Decorative for assistive tech (aria-hidden; the
// one button is tabIndex -1). Under reduced motion there is no tilt, sway or bob; the content still changes.
// Transforms are written through the CSSOM (element.style), never a style attribute, so the nonce-only CSP holds.
import { BadgeCheck, Bell, FileText, Hand, LayoutGrid, Link2, MessageCircle, MoonStar, Sparkles, Users, Wallet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

type Status = "overdue" | "reminded" | "promised" | "paid" | "checking";
interface Row {
  id: string;
  who: string;
  amount: number;
  status: Status;
  note: string;
}

const START: Row[] = [
  { id: "INV-1042", who: "Customer A", amount: 48_500, status: "overdue", note: "9 days late" },
  { id: "INV-1039", who: "Customer B", amount: 12_000, status: "promised", note: "promised 30 Nov" },
  { id: "INV-1031", who: "Customer C", amount: 7_250, status: "overdue", note: "3 days late" },
  { id: "INV-1027", who: "Customer D", amount: 22_400, status: "paid", note: "receipt sent" },
];
const START_COLLECTED = 22_400;

interface Beat {
  icon: typeof Bell;
  title: string;
  detail: string;
  apply: (rows: Row[]) => Row[];
  collected?: number;
}

const set = (rows: Row[], id: string, status: Status, note: string) => rows.map((r) => (r.id === id ? { ...r, status, note } : r));

const BEATS: Beat[] = [
  { icon: Bell, title: "Reminder sent", detail: "INV-1031 · friendly email · 10:02", apply: (r) => set(r, "INV-1031", "reminded", "reminded today") },
  { icon: MessageCircle, title: "Reply received", detail: "INV-1031 · “Paying on Friday”", apply: (r) => r },
  { icon: Sparkles, title: "Promise recorded", detail: "INV-1031 · rules accepted the date", apply: (r) => set(r, "INV-1031", "promised", "promised Fri") },
  { icon: Wallet, title: "Stripe confirmed", detail: "INV-1039 · PKR 12,000", apply: (r) => set(r, "INV-1039", "paid", "receipt sent"), collected: 12_000 },
  { icon: FileText, title: "Proof uploaded", detail: "INV-1042 · a person checks it", apply: (r) => set(r, "INV-1042", "checking", "proof to check") },
];

const CHIP: Record<Status, { label: string; cls: string }> = {
  overdue: { label: "Overdue", cls: "bg-warning-soft text-warning-ink ring-warning-line" },
  reminded: { label: "Reminded", cls: "bg-info-soft text-info-ink ring-info-line" },
  promised: { label: "Promised", cls: "bg-brand-soft text-brand-soft-ink ring-brand/40" },
  paid: { label: "Paid", cls: "bg-success-soft text-success-ink ring-success-line" },
  checking: { label: "Checking", cls: "bg-chip text-chip-ink ring-line" },
};

const pkr = (n: number) => `PKR ${n.toLocaleString("en-US")}`;

function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      const v = Math.round(a + (target - a) * (1 - (1 - k) ** 3));
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export function HeroDevice({ className }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [rows, setRows] = useState<Row[]>(START);
  const [collected, setCollected] = useState(START_COLLECTED);
  const [beat, setBeat] = useState(-1);
  const [approved, setApproved] = useState(false);
  const [visible, setVisible] = useState(true);
  const shownCollected = useCountUp(collected);

  // The story loop: one beat every 2.6 s while on screen, then a pause and a reset.
  useEffect(() => {
    if (!visible) return;
    const id = window.setTimeout(() => {
      const next = beat + 1;
      if (next >= BEATS.length + 1) {
        setRows(START);
        setCollected(START_COLLECTED);
        setApproved(false);
        setBeat(-1);
        return;
      }
      const b = BEATS[next];
      if (b) {
        setRows((r) => b.apply(r));
        if (b.collected) setCollected((c) => c + (b.collected ?? 0));
      }
      setBeat(next);
    }, beat === -1 ? 1200 : 2600);
    return () => window.clearTimeout(id);
  }, [beat, visible]);

  // Only animate while on screen and the tab is visible.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting && document.visibilityState === "visible"));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Tilt toward the pointer, damped; slow sway when idle. Base pose: turned left and tipped back, like a product shot.
  useEffect(() => {
    const el = wrap.current;
    const st = stage.current;
    if (!el || !st) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = { x: 10, y: -18 };
    if (reduce) {
      st.style.transform = `rotateX(${base.x}deg) rotateY(${base.y}deg)`;
      return;
    }
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let lastMove = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      target.y = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      lastMove = performance.now();
    };
    const loop = (t: number) => {
      const idle = t - lastMove > 2500;
      const tx = idle ? Math.sin(t / 2600) * 0.35 : -target.x;
      const ty = idle ? Math.cos(t / 3400) * 0.45 : target.y;
      cur.x += (tx - cur.x) * 0.06;
      cur.y += (ty - cur.y) * 0.06;
      st.style.transform = `rotateX(${(base.x + cur.x * 9).toFixed(2)}deg) rotateY(${(base.y + cur.y * 14).toFixed(2)}deg)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const approve = () => {
    if (approved) return;
    setApproved(true);
    setRows((r) => set(r, "INV-1042", "reminded", "firm reminder sent"));
  };

  const live = beat >= 0 ? BEATS[beat] : null;
  const LiveIcon = live?.icon ?? Bell;
  const overdue = rows.filter((r) => r.status === "overdue" || r.status === "reminded" || r.status === "checking").reduce((s, r) => s + r.amount, 0);
  const promised = rows.filter((r) => r.status === "promised").length;

  return (
    <div ref={wrap} aria-hidden="true" className={cn("relative grid select-none place-items-center [perspective:1600px]", className)}>
      <div aria-hidden="true" className="device-glow absolute inset-x-[10%] bottom-[6%] h-1/3 rounded-full" />
      <div ref={stage} className="relative w-[560px] -translate-x-4 scale-[0.46] sm:translate-x-0 [transform-style:preserve-3d] [transform:rotateX(10deg)_rotateY(-18deg)] sm:scale-[0.74] lg:scale-[0.86] xl:scale-100">
        {/* Back plane: the app window */}
        <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-elev-4 [transform:translateZ(0px)]">
          <div className="flex items-center gap-2 border-b border-line bg-sunken/60 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-error-line" />
            <span className="size-2.5 rounded-full bg-warning-line" />
            <span className="size-2.5 rounded-full bg-success-line" />
            <span className="ml-3 t-caption font-medium text-ink-muted">Dueloop · Overview</span>
            <span className="ml-auto flex items-center gap-1.5 t-caption text-ink-muted">
              <span className="size-1.5 rounded-full bg-neon glow-neon" /> Sending on
            </span>
          </div>
          <div className="grid grid-cols-[44px_1fr]">
            <div className="grid content-start justify-items-center gap-3 border-r border-line bg-inverse bg-sky-glow py-4 text-ink-inverse-muted">
              <LayoutGrid className="size-4 text-neon" />
              <FileText className="size-4" />
              <Hand className="size-4" />
              <Users className="size-4" />
              <Wallet className="size-4" />
            </div>
            <div className="grid gap-3 p-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-linear-to-br from-brand to-brand-hover p-3 text-on-brand shadow-glow-brand">
                  <p className="t-caption font-semibold">Overdue now</p>
                  <p className="mt-1 text-[1.05rem] font-bold tabular-nums">{pkr(overdue)}</p>
                </div>
                <div className="rounded-xl border border-line bg-panel p-3">
                  <p className="t-caption font-semibold text-ink-muted">Collected</p>
                  <p className="mt-1 text-[1.05rem] font-bold text-ink tabular-nums">{pkr(shownCollected)}</p>
                </div>
                <div className="rounded-xl border border-line bg-panel p-3">
                  <p className="t-caption font-semibold text-ink-muted">Promises</p>
                  <p className="mt-1 text-[1.05rem] font-bold text-ink tabular-nums">{promised} active</p>
                </div>
              </div>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {rows.map((r) => (
                  <li key={r.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-3 py-2">
                    <span className="min-w-0">
                      <span className="block t-caption font-semibold text-ink">{r.id}</span>
                      <span className="block truncate t-caption text-ink-muted">
                        {r.who} · {r.note}
                      </span>
                    </span>
                    <span className="t-caption font-medium text-ink tabular-nums">{pkr(r.amount)}</span>
                    <span className={cn("device-chip rounded-full px-2 py-0.5 text-[0.7rem] font-semibold ring-1 ring-inset", CHIP[r.status].cls)}>{CHIP[r.status].label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Floating: live event (top right) */}
        <div className="absolute -top-8 -right-10 w-64 [transform:translateZ(110px)]">
          <div className="device-bob rounded-2xl border border-line bg-panel/95 p-3 shadow-elev-3 backdrop-blur">
            <p className="flex items-center gap-2 t-caption font-semibold text-ink-muted">
              <span className="size-1.5 rounded-full bg-neon glow-neon" /> Live
            </p>
            <div key={beat} className="device-pop mt-2 flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-soft-ink">
                <LiveIcon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block t-body-sm font-semibold text-ink">{live ? live.title : "Watching 4 invoices"}</span>
                <span className="block truncate t-caption text-ink-muted">{live ? live.detail : "Next check at 09:00"}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Floating: approval (bottom left), the button works */}
        <div className="absolute -bottom-10 -left-6 w-64 [transform:translateZ(150px)]">
          <div className="device-bob-slow rounded-2xl border border-line bg-panel/95 p-3 shadow-elev-4 backdrop-blur">
            <p className="flex items-center gap-2 t-caption font-semibold text-warning-ink">
              <Hand className="size-3.5" /> {approved ? "Approved" : "Needs approval"}
            </p>
            <p className="mt-1 t-body-sm font-semibold text-ink">INV-1042 · firm reminder</p>
            <p className="t-caption text-ink-muted">WhatsApp · checked again right before sending</p>
            <button
              type="button"
              tabIndex={-1}
              onClick={approve}
              className={cn(
                "press mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 t-caption font-semibold transition-colors-fast",
                approved ? "bg-success-soft text-success-ink" : "bg-brand text-on-brand hover:bg-brand-hover",
              )}
            >
              {approved ? (
                <>
                  <BadgeCheck className="size-3.5" /> Sent once · 10:04
                </>
              ) : (
                "Approve and send"
              )}
            </button>
          </div>
        </div>

        {/* Floating chips */}
        <div className="absolute top-1/2 -right-16 [transform:translateZ(190px)]">
          <span className="device-bob inline-flex items-center gap-1.5 rounded-full border border-line bg-panel/95 px-3 py-1.5 t-caption font-semibold text-ink shadow-elev-2 backdrop-blur">
            <MoonStar className="size-3.5 text-link" /> Quiet hours 20:00–09:00
          </span>
        </div>
        <div className="absolute -top-5 left-24 [transform:translateZ(70px)]">
          <span className="device-bob-slow inline-flex items-center gap-1.5 rounded-full bg-neon px-3 py-1.5 t-caption font-semibold text-on-neon shadow-glow-neon">
            <Link2 className="size-3.5" /> Pay link · your Stripe
          </span>
        </div>
      </div>
    </div>
  );
}
