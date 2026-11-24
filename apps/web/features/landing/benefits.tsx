import { ArrowRight, BadgeCheck, Clock3, Hand, Link2, Mail, MessageCircle, MoonStar, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { cn } from "cn";
import { COPY } from "./copy";

/**
 * Landing "Benefits / 01" (2026-11-24): a bento of three product vignettes instead of icon cards. Each vignette is a
 * small, static picture of what Dueloop really does (a schedule that waits for quiet hours and approval, a reply
 * turned into a recorded promise, money confirmed while an "already paid" claim waits for a person). The pictures are
 * decorative (aria-hidden); the heading and text of each card carry the meaning. Example data, not live data.
 */

type Tone = "success" | "info" | "warning" | "neutral";
const CHIP: Record<Tone, string> = {
  success: "bg-success-soft text-success-ink ring-success-line",
  info: "bg-info-soft text-info-ink ring-info-line",
  warning: "bg-warning-soft text-warning-ink ring-warning-line",
  neutral: "bg-chip text-chip-ink ring-line",
};

function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 t-caption font-medium whitespace-nowrap ring-1 ring-inset", CHIP[tone])}>{children}</span>;
}

function Card({ kicker, title, body, className, textFirst = false, children }: { kicker: string; title: string; body: string; className?: string; textFirst?: boolean; children: React.ReactNode }) {
  const text = (
    <div className="grid gap-2">
      <p className="t-label text-link">{kicker}</p>
      <h3 className="t-heading-lg max-w-[22ch] text-ink">{title}</h3>
      <p className="t-body-md max-w-[52ch] text-ink-muted">{body}</p>
    </div>
  );
  const art = (
    <div aria-hidden="true" className="relative">
      {children}
    </div>
  );
  return (
    <li className={cn("bento-card group relative isolate grid gap-8 overflow-hidden rounded-3xl border border-line bg-panel/50 p-5 md:p-7", textFirst ? "content-start" : "content-between", className)}>
      {textFirst ? (
        <>
          {text}
          {art}
        </>
      ) : (
        <>
          {art}
          {text}
        </>
      )}
    </li>
  );
}

/** A week at a glance: send days, quiet nights, a skipped holiday and the weekly cap (example data). */
function WeekStrip() {
  const days: { d: string; kind: "sent" | "quiet" | "holiday" | "none" }[] = [
    { d: "Mon", kind: "sent" },
    { d: "Tue", kind: "quiet" },
    { d: "Wed", kind: "none" },
    { d: "Thu", kind: "sent" },
    { d: "Fri", kind: "holiday" },
    { d: "Sat", kind: "quiet" },
    { d: "Sun", kind: "none" },
  ];
  return (
    <div className="mt-4 rounded-2xl border border-line bg-canvas/60 p-4">
      <div className="grid grid-cols-7 gap-2">
        {days.map((x) => (
          <div key={x.d} className="grid justify-items-center gap-2">
            <span className="t-caption text-ink-muted">{x.d}</span>
            <span
              className={cn(
                "grid h-14 w-full place-items-center rounded-xl border",
                x.kind === "sent" && "border-brand/50 bg-linear-to-b from-brand-soft to-panel text-brand",
                x.kind === "quiet" && "border-line bg-sunken text-ink-muted",
                x.kind === "holiday" && "border-dashed border-warning-line bg-warning-soft/50 text-warning-ink",
                x.kind === "none" && "border-line bg-panel",
              )}
            >
              {x.kind === "sent" ? <Mail className="size-4" /> : x.kind === "quiet" ? <MoonStar className="size-4" /> : x.kind === "holiday" ? <span className="t-caption font-semibold">Off</span> : null}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 t-caption text-ink-muted">
        <span>2 of 3 messages this week · holidays skipped</span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-20 overflow-hidden rounded-full bg-track">
            <span className="block h-full w-2/3 rounded-full bg-brand" />
          </span>
          weekly cap
        </span>
      </div>
    </div>
  );
}

function Schedule() {
  const rows: { day: string; icon: typeof Mail; what: string; chip: React.ReactNode; state: "done" | "wait" | "hold" | "next" }[] = [
    { day: "Day 1", icon: Mail, what: "Friendly reminder", chip: <Chip tone="success"><BadgeCheck className="size-3" /> Sent 10:02</Chip>, state: "done" },
    { day: "Day 7", icon: Mail, what: "Gentle nudge", chip: <Chip tone="info"><MoonStar className="size-3" /> Quiet hours · waits for 09:00</Chip>, state: "wait" },
    { day: "Day 14", icon: MessageCircle, what: "Firm reminder on WhatsApp", chip: <Chip tone="warning"><Hand className="size-3" /> Needs your approval</Chip>, state: "hold" },
    { day: "Day 21", icon: UserRound, what: "Hand to a person", chip: <Chip tone="neutral">Escalate</Chip>, state: "next" },
  ];
  return (
    <div className="rounded-2xl border border-line bg-canvas/80 shadow-elev-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <span className="flex items-center gap-2 t-body-sm font-semibold text-ink">
          <span className="size-2 rounded-full bg-warning-line" /> INV-1042
        </span>
        <span className="t-caption text-ink-muted tabular-nums">PKR 48,500 · 9 days overdue</span>
      </div>
      <ol className="relative grid gap-1 p-3 before:absolute before:top-7 before:bottom-7 before:left-[1.65rem] before:w-px before:bg-line">
        {rows.map((r) => (
          <li key={r.day} className={cn("relative grid grid-cols-[auto_1fr] items-center gap-3 rounded-xl px-2 py-2.5", r.state === "hold" && "bg-warning-soft/40 ring-1 ring-warning-line/60")}>
            <span
              className={cn(
                "relative z-10 grid size-7 place-items-center rounded-full ring-4 ring-canvas",
                r.state === "done" ? "bg-brand text-on-brand" : r.state === "next" ? "bg-sunken text-ink-muted" : "bg-panel text-brand ring-offset-0",
              )}
            >
              <r.icon className="size-3.5" />
            </span>
            <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="min-w-0">
                <span className="block t-caption text-ink-muted tabular-nums">{r.day}</span>
                <span className="block t-body-sm font-medium text-ink">{r.what}</span>
              </span>
              <span className="flex items-center gap-2">
                {r.chip}
                {r.state === "hold" ? <span className="rounded-full bg-brand px-2.5 py-0.5 t-caption font-semibold text-on-brand">Approve</span> : null}
              </span>
            </span>
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-2 border-t border-line px-4 py-2.5 t-caption text-ink-muted">
        <ShieldCheck className="size-3.5 text-neon" /> Checked again right before each send: balance, consent, quiet hours, budget.
      </div>
    </div>
  );
}

function Reply() {
  return (
    <div className="grid gap-3">
      <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-canvas/80 px-4 py-3 shadow-elev-2">
        <p className="t-body-sm text-ink">Sorry for the delay, I&apos;ll pay on the 30th.</p>
        <p className="mt-1 t-caption text-ink-muted">Customer · WhatsApp · 11:24</p>
      </div>
      <div className="ml-6 grid gap-2 rounded-2xl border border-dashed border-line-control px-4 py-3">
        <p className="flex items-center gap-2 t-caption font-semibold text-ink-muted">
          <Sparkles className="size-3.5 text-neon" /> AI suggests
        </p>
        <p className="t-body-sm text-ink">Promise to pay · 30 Nov</p>
      </div>
      <div className="ml-12 grid gap-2 rounded-2xl border border-brand/60 bg-brand-soft/60 px-4 py-3 shadow-glow-brand">
        <p className="flex items-center gap-2 t-caption font-semibold text-brand-soft-ink">
          <ShieldCheck className="size-3.5" /> Rules decide
        </p>
        <ul className="grid gap-1 t-caption text-ink-2">
          <li className="flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-success-ink" /> Sender verified</li>
          <li className="flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-success-ink" /> Date within 90 days</li>
        </ul>
        <Chip tone="success">Promise recorded · reminders pause</Chip>
      </div>
    </div>
  );
}

function Money() {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas/80 px-4 py-3">
        <span className="flex items-center gap-2 t-body-sm text-ink">
          <Link2 className="size-4 text-neon" /> Pay link opened
        </span>
        <span className="t-caption text-ink-muted">09:41</span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-success-line bg-success-soft/50 px-4 py-3">
        <span className="flex items-center gap-2 t-body-sm font-medium text-ink">
          <BadgeCheck className="size-4 text-success-ink" /> Stripe confirmed
        </span>
        <span className="t-body-sm font-semibold text-ink tabular-nums">PKR 48,500</span>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-canvas/80 px-4 py-3 opacity-90">
        <span className="flex items-center gap-2 t-body-sm text-ink-muted">
          <Clock3 className="size-4" /> &ldquo;Already paid&rdquo; reply
        </span>
        <Chip tone="neutral">A person checks</Chip>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full w-full rounded-full bg-linear-to-r from-brand to-neon" />
      </div>
    </div>
  );
}

export function Benefits() {
  const [remind, understand, paid] = COPY.promises;
  return (
    <section aria-labelledby="promises-h" className="mx-auto grid max-w-(--content-max) gap-12 gutter py-24 md:py-32">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div className="grid gap-4">
          <p className="t-label flex items-center gap-2">
            <span className="text-link">Benefits</span>
            <span aria-hidden="true" className="text-ink-subtle">/ 01</span>
          </p>
          <h2 id="promises-h" className="t-display-xl max-w-[18ch] text-ink">
            The polite part, on schedule. <span className="text-ink-subtle">The decisions, with you.</span>
          </h2>
        </div>
        <a href="#how" className="group inline-flex min-h-11 items-center gap-2 t-body-md font-semibold text-link">
          See the whole loop
          <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-(--duration-fast) group-hover:translate-x-1" />
        </a>
      </div>
      <ul className="grid gap-4 lg:grid-cols-12 lg:grid-rows-[auto_auto]">
        <Card kicker={remind?.title ?? "Remind"} title="Reminders that know when to stay quiet." body={remind?.body ?? ""} className="lg:col-span-7 lg:row-span-2" textFirst>
          <Schedule />
          <WeekStrip />
        </Card>
        <Card kicker={understand?.title ?? "Understand"} title="Replies become decisions, not guesses." body={understand?.body ?? ""} className="lg:col-span-5">
          <Reply />
        </Card>
        <Card kicker={paid?.title ?? "Get paid"} title="Money is confirmed, never assumed." body={paid?.body ?? ""} className="lg:col-span-5">
          <Money />
        </Card>
      </ul>
      <p className="t-caption text-ink-subtle">Illustrations with example data, not live data.</p>
    </section>
  );
}
