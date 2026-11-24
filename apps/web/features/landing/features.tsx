"use client";

// Feature grid (landing, 2026-11-25): cards in the Supabase manner. Each card has a thin icon beside its title, a
// sentence whose key phrase is bright and the rest muted, and a small line illustration with one quiet animation
// that shows the feature working. All motion is CSS (styles/globals.css, `feat-*`): it stops off screen, under
// reduced motion (final frames shown), and with the section's Pause button. Illustrations are decorative
// (aria-hidden) and use example data in US dollars; the text carries the meaning.
import { CalendarClock, CreditCard, FileSpreadsheet, Hand, MessagesSquare, MoonStar, Power, Scale } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

function Card({
  icon: Icon,
  title,
  lead,
  rest,
  className,
  center = false,
  children,
}: {
  icon: typeof CalendarClock;
  title: string;
  lead: string;
  rest: string;
  className?: string;
  /** Centre the illustration in the card's free height (tall cards) instead of pinning it to the bottom. */
  center?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <li className={cn("feat-card group relative flex flex-col overflow-hidden rounded-xl border border-line bg-panel", className)}>
      <div className="grid gap-3 p-7 pb-0 md:p-8 md:pb-0">
        <h3 className="flex items-center gap-2.5 t-heading-md text-ink">
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-[18px] shrink-0" />
          {title}
        </h3>
        <p className="t-body-md max-w-[40ch] text-ink-muted">
          <span className="text-ink">{lead}</span> {rest}
        </p>
      </div>
      <div aria-hidden="true" className={cn("relative select-none", center ? "flex flex-1 flex-col justify-center" : "mt-auto")}>
        {children}
      </div>
    </li>
  );
}

/** Reminders: a dot travels the schedule, slows through quiet hours, and each step flashes as it is reached. */
function Timeline() {
  // Positions and flash delays are classes (the nonce-only CSP blocks style attributes). The delays match the
  // moments the travelling dot reaches each step in the 8 s `feat-travel` loop.
  const nodes = [
    { pos: "left-[8%]", delay: "[animation-delay:0s]", day: "Day 1", via: "Email" },
    { pos: "left-[34%]", delay: "[animation-delay:1.6s]", day: "Day 7", via: "Email" },
    { pos: "left-[66%]", delay: "[animation-delay:4.8s]", day: "Day 14", via: "WhatsApp" },
    { pos: "left-[90%]", delay: "[animation-delay:6.6s]", day: "Day 21", via: "A person" },
  ];
  return (
    <div className="relative mx-7 mt-10 mb-8 h-36 md:mx-8">
      <div className="absolute inset-x-[8%] top-1/2 border-t border-dashed border-line-strong" />
      <div className="absolute top-[calc(50%-1.25rem)] left-[42%] flex h-10 w-[16%] items-start justify-center rounded-md bg-sunken pt-1">
        <span className="flex items-center gap-1 t-caption text-ink-muted">
          <MoonStar strokeWidth={1.5} className="size-3.5" /> Quiet
        </span>
      </div>
      {nodes.map((n) => (
        <div key={n.day} className={cn("absolute top-0 grid h-full -translate-x-1/2 grid-rows-[1fr_auto_1fr] justify-items-center", n.pos)}>
          <span className="self-end pb-3 t-caption font-medium whitespace-nowrap text-ink">{n.day}</span>
          <span className={cn("feat-anim feat-node relative size-3 rounded-full border border-line-strong bg-panel", n.delay)} />
          <span className="pt-3 t-caption whitespace-nowrap text-ink-muted">{n.via}</span>
        </div>
      ))}
      <span className="feat-anim feat-travel absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-4 ring-brand/20" />
    </div>
  );
}

/** Approvals: a cursor presses Approve; the reminder leaves the queue and the next one moves up. */
function Approvals() {
  return (
    <div className="relative mx-7 mt-8 mb-8 h-44 md:mx-8">
      <div className="feat-anim feat-q3 absolute inset-x-6 top-8 h-24 rounded-lg border border-line bg-sunken" />
      <div className="feat-anim feat-q2 absolute inset-x-3 top-4 grid h-24 content-end gap-1.5 rounded-lg border border-line bg-panel p-3.5">
        <span className="h-1.5 w-2/3 rounded-full bg-sunken" />
        <span className="h-1.5 w-1/3 rounded-full bg-sunken" />
      </div>
      <div className="feat-anim feat-q1 absolute inset-x-0 top-0 grid gap-2 rounded-lg border border-line-strong bg-panel p-3.5">
        <span className="t-caption text-ink-muted">INV-1042 · WhatsApp</span>
        <span className="t-body-sm text-ink">Firm reminder, $4,850.00</span>
        <span className="flex items-center justify-between">
          <span className="feat-anim feat-sent t-caption text-success-ink">Sent once</span>
          <span className="feat-anim feat-press rounded-md bg-brand px-2.5 py-1 t-caption font-semibold text-on-brand">Approve</span>
        </span>
      </div>
      <svg className="feat-anim feat-cursor absolute size-5 text-ink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 3l14 8-6 1.5L10 19z" className="fill-panel" />
      </svg>
    </div>
  );
}

/** Stop-all switch: hovering the card flips it (no ambient motion). */
function KillSwitch() {
  return (
    <div className="grid gap-5 px-7 pt-8 pb-8 md:px-8">
      <div className="flex items-center gap-3">
        <span className="relative h-6 w-11 rounded-full bg-brand transition-colors duration-(--duration-base) group-hover:bg-warning-ink">
          <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-panel transition-transform duration-(--duration-base) ease-(--ease-standard) group-hover:translate-x-5" />
        </span>
        <span className="t-body-sm text-ink">
          <span className="group-hover:hidden">Sending on</span>
          <span className="hidden group-hover:inline">All sending paused</span>
        </span>
      </div>
      <code className="w-fit rounded-full border border-line px-3 py-1.5 font-mono text-[0.75rem] whitespace-nowrap text-ink-muted">
        $ pnpm <span className="text-link">tenant pause</span> --global
      </code>
    </div>
  );
}

/** Import: CSV rows become invoices; a highlight sweeps down the rows. */
function ImportRows() {
  const rows = [
    ["row 2", "INV-1042", "$4,850.00", "[animation-delay:0s]"],
    ["row 3", "INV-1039", "$1,200.00", "[animation-delay:0.6s]"],
    ["row 4", "INV-1031", "$725.00", "[animation-delay:1.2s]"],
    ["row 5", "INV-1027", "$2,240.00", "[animation-delay:1.8s]"],
    ["row 6", "INV-1019", "$980.00", "[animation-delay:2.4s]"],
  ] as const;
  return (
    <div className="mt-8 mb-6 [mask-image:linear-gradient(to_bottom,black_75%,transparent)]">
      <p className="mx-7 mb-3 w-fit rounded-md border border-line px-2 py-1 font-mono text-[0.75rem] text-ink-muted md:mx-8">POST /v1/invoices</p>
      <ul className="border-t border-dashed border-line-strong">
        {rows.map(([row, inv, amt, delay]) => (
          <li key={row} className={cn("feat-anim feat-row flex items-center gap-2 border-b border-dashed border-line-strong px-7 py-2.5 md:px-8", delay)}>
            <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[0.75rem] whitespace-nowrap text-ink-muted">{row}</span>
            <span className="h-px w-4 bg-line-strong" />
            <span className="rounded-full border border-line px-2.5 py-0.5 t-caption whitespace-nowrap text-ink transition-transform duration-(--duration-base) group-hover:translate-x-1">
              {inv} · {amt}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Replies: the customer writes, typing dots, then the plan appears; another person's cursor drifts nearby. */
function Replies() {
  return (
    <div className="relative mx-7 mt-8 mb-8 h-48 md:mx-8">
      <div className="max-w-[88%] rounded-lg border border-line bg-sunken px-3 py-2">
        <p className="t-body-sm text-ink">I&rsquo;ll pay on the 30th.</p>
      </div>
      <div className="feat-anim feat-typing absolute top-16 left-0 flex gap-1 rounded-full border border-line px-3 py-2.5">
        <span className="feat-anim feat-dot size-1.5 rounded-full bg-ink-muted" />
        <span className="feat-anim feat-dot size-1.5 rounded-full bg-ink-muted [animation-delay:150ms]" />
        <span className="feat-anim feat-dot size-1.5 rounded-full bg-ink-muted [animation-delay:300ms]" />
      </div>
      <div className="feat-anim feat-plan absolute top-16 right-0 left-6 grid gap-1 rounded-lg border border-line-strong bg-panel px-3 py-2.5">
        <span className="t-caption text-ink-muted">AI suggests: promise, 30 Nov</span>
        <span className="flex items-center gap-1.5 t-body-sm text-ink">
          <span className="size-1.5 rounded-full bg-brand" /> Rules agree. Promise recorded.
        </span>
      </div>
      <span className="feat-anim feat-drift absolute bottom-0 left-1/2 flex items-center gap-1">
        <svg className="size-4 text-ink-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M5 3l14 8-6 1.5L10 19z" />
        </svg>
        <span className="rounded-full border border-line px-2 py-0.5 t-caption text-ink-muted">Accountant</span>
      </span>
    </div>
  );
}

/** Payments: confirmations scroll past like a log. */
function PaymentLog() {
  const items = [
    { what: "Stripe confirmed", amt: "$1,200.00", dot: "bg-success-ink" },
    { what: "Bank transfer recorded", amt: "$725.00", dot: "bg-success-ink" },
    { what: "“Already paid” reply", amt: "A person checks", dot: "bg-warning-ink" },
    { what: "Stripe confirmed", amt: "$4,850.00", dot: "bg-success-ink" },
    { what: "Refund on INV-0998", amt: "Task for a person", dot: "bg-warning-ink" },
    { what: "Proof uploaded", amt: "Waiting to check", dot: "bg-ink-muted" },
  ];
  const list = (key: string) => (
    <ul key={key} className="grid">
      {items.map((it, i) => (
        <li key={`${key}-${i}`} className="flex items-center justify-between gap-3 border-b border-line px-7 py-2.5 md:px-8">
          <span className="flex items-center gap-2 t-body-sm text-ink">
            <span className={cn("size-1.5 rounded-full", it.dot)} />
            {it.what}
          </span>
          <span className="t-caption whitespace-nowrap text-ink-muted tabular-nums">{it.amt}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="mt-8 h-52 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_75%,transparent)]">
      <div className="feat-anim feat-log">
        {list("a")}
        {list("b")}
      </div>
    </div>
  );
}

/** Ledger: received = applied + credit, with the split drawn as one bar that fills when the grid comes into view. */
function Ledger() {
  return (
    <div className="grid gap-4 px-7 pt-8 pb-8 md:px-8">
      <dl className="grid grid-cols-3 gap-2 tabular-nums">
        <div>
          <dt className="t-caption text-ink-muted">Received</dt>
          <dd className="t-body-sm font-medium text-ink">$4,850.00</dd>
        </div>
        <div>
          <dt className="t-caption text-ink-muted">Applied</dt>
          <dd className="t-body-sm font-medium text-ink">$4,500.00</dd>
        </div>
        <div>
          <dt className="t-caption text-ink-muted">Credit</dt>
          <dd className="t-body-sm font-medium text-ink">$350.00</dd>
        </div>
      </dl>
      <div className="flex h-2 overflow-hidden rounded-full bg-track">
        <span className="feat-anim feat-fill h-full w-[92.8%] origin-left bg-brand" />
        <span className="feat-anim feat-fill h-full w-[7.2%] origin-left bg-link [animation-delay:400ms]" />
      </div>
      <p className="t-caption text-ink-muted">Checked for every receipt by the integrity check.</p>
    </div>
  );
}

export function Features() {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id="features"
      aria-labelledby="features-h"
      data-inview={inView}
      data-paused={paused}
      className="feat-grid mx-auto grid max-w-(--content-max) gap-12 gutter pt-28 pb-20 md:pt-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="features-h" tabIndex={-1} className="t-display-lg max-w-[22ch]">
          <span className="text-ink-muted">Follow-up, handled</span>
          <br />
          <span className="text-ink">from first reminder to receipt</span>
        </h2>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="feat-pause t-body-sm font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {paused ? "Play animations" : "Pause animations"}
        </button>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        <Card icon={CalendarClock} title="Reminders" lead="Scheduled reminders by email or WhatsApp" rest="that respect quiet hours, holidays and consent." className="md:col-span-2 lg:col-span-6 lg:row-span-2" center>
          <Timeline />
          <ul className="grid gap-1.5 px-7 pb-8 t-body-sm text-ink md:px-8">
            <li className="flex items-center gap-2"><span className="h-px w-3 bg-ink-muted" /> A weekly cap on messages per invoice</li>
            <li className="flex items-center gap-2"><span className="h-px w-3 bg-ink-muted" /> Escalates to a person when the sequence ends</li>
            <li className="flex items-center gap-2"><span className="h-px w-3 bg-ink-muted" /> Stops the moment an invoice is paid</li>
          </ul>
        </Card>
        <Card icon={Hand} title="Approvals" lead="Every reminder can wait for you." rest="One approval covers one message, checked again just before it sends." className="lg:col-span-3">
          <Approvals />
        </Card>
        <Card icon={Power} title="Stop-all switch" lead="Pause every send" rest="for one business, or for the whole server, in one step." className="lg:col-span-3">
          <KillSwitch />
        </Card>
        <Card icon={Scale} title="Ledger" lead="Every receipt balances." rest="Money received equals amount applied plus credit." className="md:col-span-2 lg:col-span-6">
          <Ledger />
        </Card>
        <Card icon={FileSpreadsheet} title="Import" lead="CSV upload or REST API." rest="Preview every change. The same file twice changes nothing." className="lg:col-span-4">
          <ImportRows />
        </Card>
        <Card icon={MessagesSquare} title="Replies" lead="Replies become promises, disputes or tasks." rest="AI can suggest a meaning; rules decide." className="lg:col-span-4">
          <Replies />
        </Card>
        <Card icon={CreditCard} title="Payments" lead="Confirmed by Stripe or by a person" rest="with a bank reference. “Already paid” never closes an invoice." className="md:col-span-2 lg:col-span-4">
          <PaymentLog />
        </Card>
      </ul>
      <p className="t-caption text-ink-muted">Illustrations use example data.</p>
    </section>
  );
}
