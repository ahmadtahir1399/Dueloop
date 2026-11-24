import { cn } from "cn";
import { COPY } from "./copy";

/**
 * What Dueloop does (landing, 2026-11-24): three rows, each a short statement beside a picture of that part of the
 * product in the app's own visual language (hairlines, a status dot, plain text). No icons, badges or bento boxes.
 * Pictures are decorative (aria-hidden) and use example data; the text carries the meaning.
 */

function Dot({ className }: { className: string }) {
  return <span className={cn("inline-block size-1.5 shrink-0 rounded-full", className)} />;
}

function Picture({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-xl border border-line bg-panel select-none">
      {children}
    </div>
  );
}

function Schedule() {
  const rows = [
    { day: "Day 1", what: "Friendly reminder, email", state: "Sent at 10:02", dot: "bg-success-ink" },
    { day: "Day 7", what: "Gentle nudge, email", state: "Waits for 09:00 (quiet hours)", dot: "bg-info-ink" },
    { day: "Day 14", what: "Firm reminder, WhatsApp", state: "Waits for your approval", dot: "bg-warning-ink" },
    { day: "Day 21", what: "Hand to a person", state: "Not yet", dot: "bg-ink-muted" },
  ];
  return (
    <Picture>
      <div className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
        <span className="t-body-sm font-semibold text-ink">INV-1042</span>
        <span className="t-caption text-ink-muted tabular-nums">PKR 48,500 · 9 days late</span>
      </div>
      <ol className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.day} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 px-4 py-3">
            <span className="t-caption text-ink-muted tabular-nums">{r.day}</span>
            <span className="min-w-0">
              <span className="block t-body-sm text-ink">{r.what}</span>
              <span className="mt-0.5 flex items-center gap-1.5 t-caption text-ink-muted">
                <Dot className={r.dot} />
                {r.state}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </Picture>
  );
}

function Reply() {
  return (
    <Picture>
      <div className="grid gap-4 p-4">
        <div className="max-w-[85%] rounded-lg bg-sunken px-3.5 py-2.5">
          <p className="t-body-sm text-ink">Sorry for the delay, I&rsquo;ll pay on the 30th.</p>
          <p className="mt-1 t-caption text-ink-muted">Customer B, WhatsApp, 11:24</p>
        </div>
        <dl className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-line pt-4 t-body-sm">
          <dt className="text-ink-muted">AI suggestion</dt>
          <dd className="text-ink">Promise to pay on 30 Nov</dd>
          <dt className="text-ink-muted">Sender</dt>
          <dd className="text-ink">Verified by WhatsApp</dd>
          <dt className="text-ink-muted">Date check</dt>
          <dd className="text-ink">Within 90 days</dd>
          <dt className="text-ink-muted">Result</dt>
          <dd className="flex items-center gap-1.5 font-medium text-ink">
            <Dot className="bg-brand" />
            Promise recorded, reminders pause
          </dd>
        </dl>
      </div>
    </Picture>
  );
}

function Money() {
  const rows = [
    { what: "Pay link opened", when: "09:41", value: "", dot: "bg-ink-muted" },
    { what: "Stripe confirmed the payment", when: "09:43", value: "PKR 48,500", dot: "bg-success-ink" },
    { what: "Invoice marked paid, receipt sent", when: "09:43", value: "", dot: "bg-success-ink" },
    { what: "Another customer says “already paid”", when: "10:15", value: "A person checks", dot: "bg-warning-ink" },
  ];
  return (
    <Picture>
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.what} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 t-body-sm text-ink">
                <Dot className={r.dot} />
                {r.what}
              </span>
              <span className="mt-0.5 block pl-3 t-caption text-ink-muted tabular-nums">{r.when}</span>
            </span>
            <span className="t-body-sm text-ink tabular-nums">{r.value}</span>
          </li>
        ))}
      </ul>
    </Picture>
  );
}

export function Benefits() {
  const [remind, understand, paid] = COPY.promises;
  const items = [
    { id: "remind", title: "Reminders on your schedule", body: remind?.body ?? "", picture: <Schedule /> },
    { id: "understand", title: "Replies sorted into decisions", body: understand?.body ?? "", picture: <Reply /> },
    { id: "paid", title: "Money confirmed, not assumed", body: paid?.body ?? "", picture: <Money /> },
  ];
  return (
    <section aria-labelledby="promises-h" className="mx-auto grid max-w-(--content-max) gap-12 gutter pt-28 pb-16 md:pt-32">
      <h2 id="promises-h" className="t-display-lg max-w-[22ch] text-ink">
        What Dueloop does every day
      </h2>
      <div className="grid gap-16 md:gap-24">
        {items.map((it, i) => (
          <div key={it.id} className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
            <div className={cn("grid gap-3 md:col-span-5", i % 2 === 1 && "md:order-2 md:col-start-8")}>
              <h3 className="t-heading-lg text-ink">{it.title}</h3>
              <p className="t-body-lg max-w-[44ch] text-ink-muted">{it.body}</p>
            </div>
            <div className={cn("md:col-span-7", i % 2 === 1 && "md:order-1 md:col-start-1")}>{it.picture}</div>
          </div>
        ))}
      </div>
      <p className="t-caption text-ink-muted">Pictures use example data.</p>
    </section>
  );
}
