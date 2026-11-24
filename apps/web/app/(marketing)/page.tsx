import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowDown, ArrowRight, ChevronRight, CircleCheck } from "lucide-react";
import { Wordmark } from "@/components/ui/wordmark";
import { Benefits } from "@/features/landing/benefits";
import { HeroDevice } from "@/features/landing/hero-device";
import { COPY } from "@/features/landing/copy";
import { LandingHeader } from "@/features/landing/landing-header";
import { StoryWrapper } from "@/features/landing/story";
import { createClient } from "@/lib/supabase/server";

/**
 * S32 Landing page (§4.9). Signed-in visitors go to Overview (§10.2 item 7, the existing session check). Every
 * call to action is a link (no forms). Pricing is not rendered (Q18); legal links only if they exist (Q19: none).
 * Look (2026-11-24): light and dark themes (the header's theme control), glossy silk artwork per theme rendered by
 * scripts/render-silk.ts, numbered section labels and a product bento. No logos, statistics or testimonials.
 */
const SAFEGUARDS = ["Approvals before sending", "One switch to stop all sending", "Quiet hours and holidays", "Your own Stripe account"] as const;

/** Silk artwork: the light render in the light theme, the dark render in the dark theme (decorative). */
function Silk({ name, width, height, className, priority = false }: { name: string; width: number; height: number; className: string; priority?: boolean }) {
  const common = { alt: "", "aria-hidden": true, width, height, ...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const }) };
  return (
    <>
      <img src={`/landing/${name}-light.webp`} {...common} className={`${className} dark:hidden`} />
      <img src={`/landing/${name}.webp`} {...common} className={`${className} hidden dark:block`} />
    </>
  );
}

function SectionLabel({ name, n }: { name: string; n: string }) {
  return (
    <p className="t-label flex items-center gap-2">
      <span className="text-link">{name}</span>
      <span aria-hidden="true" className="text-ink-subtle">/ {n}</span>
    </p>
  );
}

export default async function LandingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/overview");

  const intro = (
    <>
      <SectionLabel name="Process" n="02" />
      <h2 id="how" tabIndex={-1} className="t-display-lg max-w-[16ch] text-ink">
        From import to paid, in seven calm steps.
      </h2>
      <p className="t-body-lg prose-width text-ink-muted">Scroll through the loop. Every step is a rule you can read, and every decision about money stays with a person.</p>
    </>
  );
  const [before, after] = COPY.h1.split("on time");

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <a href="#main" className="sr-only z-(--z-skip-link) rounded-md bg-panel px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <LandingHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <section id="top" aria-labelledby="hero-h" className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0 -z-10" />
          <Silk name="silk-hero" width={1400} height={1600} priority className="silk-float pointer-events-none absolute -right-40 top-10 -z-10 h-[78svh] w-auto max-w-none opacity-30 sm:-right-24 sm:opacity-50 lg:right-[-8%] lg:top-0 lg:h-[108%] lg:opacity-60" />
          <div className="mx-auto grid min-h-[92svh] max-w-(--content-max) items-center gap-10 gutter pt-28 pb-16 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-6 lg:pt-32">
            <div className="grid content-center gap-7">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-line bg-panel/60 px-3 py-1.5 t-caption font-medium text-ink-2 backdrop-blur">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-neon glow-neon" />
              Invoice follow-up with a person in charge
            </p>
            <h1 id="hero-h" className="t-display-2xl max-w-[15ch] text-ink">
              {before}
              <em className="text-sky-gradient pr-1 italic">on time</em>
              {after}
            </h1>
            <p className="t-body-lg max-w-[46ch] text-ink-muted">{COPY.sub}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/sign-up" className="press inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-neon px-6 t-body-lg font-semibold text-on-neon shadow-glow-neon hover:brightness-105">
                {COPY.primaryCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a href="#how" className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-line-control px-6 t-body-md font-semibold text-ink hover:bg-panel">
                {COPY.secondaryCta}
                <ArrowDown aria-hidden="true" className="size-4" />
              </a>
            </div>
            <p className="flex items-start gap-2 t-body-sm text-ink-muted">
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-link" />
              {COPY.trust}
            </p>
            </div>
            <HeroDevice className="h-[300px] sm:h-[420px] lg:h-[540px] lg:translate-x-8" />
          </div>
          <div className="border-y border-line bg-panel/40 backdrop-blur">
            <ul aria-label="Built in" className="mx-auto flex max-w-(--content-max) flex-wrap items-center gap-x-8 gap-y-3 gutter py-5 t-caption font-semibold tracking-wide text-ink-muted uppercase">
              <li className="text-ink-subtle">Built in</li>
              {SAFEGUARDS.map((g) => (
                <li key={g} className="flex items-center gap-2">
                  <CircleCheck aria-hidden="true" className="size-3.5 text-link" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Benefits />

        <StoryWrapper hero={intro} steps={COPY.steps} />

        <section id="safety" aria-labelledby="safety-h" className="relative isolate overflow-hidden py-24">
          <Silk name="silk-wave" width={2400} height={900} className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 w-full opacity-50" />
          <div className="mx-auto grid max-w-(--content-max) gap-10 gutter">
            <div className="grid gap-3">
              <SectionLabel name="Safety" n="03" />
              <h2 id="safety-h" tabIndex={-1} className="t-display-lg max-w-[20ch]">
                {COPY.safetyH2}
              </h2>
            </div>
            <ul className="grid gap-4 md:grid-cols-3">
              {COPY.safety.map((s) => (
                <li key={s.title} className="reveal grid content-start gap-2 rounded-2xl border border-line bg-panel/70 p-6 backdrop-blur">
                  <h3 className="t-heading-sm">{s.title}</h3>
                  <p className="t-body-sm text-ink-muted">{s.body}</p>
                </li>
              ))}
            </ul>
            <p className="t-body-sm text-ink-muted">{COPY.safetyInline.join(" · ")}</p>
          </div>
        </section>

        <section id="payments" aria-labelledby="payments-h" className="mx-auto grid max-w-(--content-max) grid-cols-1 items-center gap-10 gutter py-20 lg:grid-cols-2 [&>*]:min-w-0">
          <div className="grid gap-3">
            <SectionLabel name="Payments" n="04" />
            <h2 id="payments-h" tabIndex={-1} className="t-display-lg">
              {COPY.paymentsH2}
            </h2>
            <p className="t-body-lg prose-width text-ink-muted">{COPY.paymentsBody}</p>
          </div>
          <figure className="reveal card-edge grid gap-4 rounded-2xl border border-line bg-panel/80 p-6 shadow-glow-brand backdrop-blur" aria-label="Example: every receipt balances">
            <p className="t-label">Every receipt balances</p>
            <div className="grid grid-cols-[auto_auto_auto_auto_auto] items-end justify-start gap-x-2 gap-y-1 tabular-nums sm:gap-x-3 [&>.fig]:t-heading-md sm:[&>.fig]:t-heading-lg">
              <span className="t-caption text-ink-muted">Received</span>
              <span />
              <span className="t-caption text-ink-muted">Applied</span>
              <span />
              <span className="t-caption text-ink-muted">Credit</span>
              <span className="fig">12,400.00</span>
              <span className="t-heading-md text-ink-muted">=</span>
              <span className="fig">12,400.00</span>
              <span className="t-heading-md text-ink-muted">+</span>
              <span className="fig">0.00</span>
            </div>
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 t-caption font-medium text-success-ink">
              <CircleCheck aria-hidden="true" className="size-3.5" /> Paid
            </span>
            <figcaption className="t-caption text-ink-muted">Illustration, not live data.</figcaption>
          </figure>
        </section>

        <section aria-labelledby="channels-h" className="border-y border-line bg-panel">
          <div className="mx-auto grid max-w-(--content-max) gap-8 gutter py-14 lg:grid-cols-2">
            <div className="grid content-start gap-3">
              <SectionLabel name="Channels" n="05" />
              <h2 id="channels-h" className="t-heading-lg">
                Channels and AI
              </h2>
              <ul className="flex flex-wrap gap-2">
                {COPY.channels.map((c) => (
                  <li key={c} className="rounded-full bg-brand-soft px-3 py-1.5 t-body-sm font-medium text-brand-soft-ink">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-3">
              <h2 className="t-heading-lg">Team roles</h2>
              <ul className="grid gap-2 t-body-md">
                {COPY.roles.map((r) => (
                  <li key={r.role}>
                    <span className="font-semibold">{r.role}:</span> <span className="text-ink-muted">{r.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-h" className="faq mx-auto grid max-w-3xl gap-6 gutter py-20">
          <SectionLabel name="Questions" n="06" />
          <h2 id="faq-h" tabIndex={-1} className="t-display-lg">
            Questions
          </h2>
          <div className="divide-y divide-line border-y border-line">
            {COPY.faq.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-3 t-heading-sm hover:text-brand">
                  <ChevronRight aria-hidden="true" className="faq-chevron size-4 shrink-0" />
                  {f.q}
                </summary>
                <p className="faq-answer pb-4 pl-7 t-body-md text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta-h" className="gutter pb-20">
          <div className="on-inverse relative isolate mx-auto grid max-w-(--content-max) justify-items-start gap-6 overflow-hidden rounded-3xl border border-line bg-inverse bg-sky-glow px-6 py-16 md:px-12 md:py-20">
            <img src="/landing/silk-orb.webp" alt="" aria-hidden="true" width={1200} height={1200} loading="lazy" className="pointer-events-none absolute -right-24 -bottom-40 -z-10 w-[min(640px,90vw)] opacity-80" />
            <h2 id="cta-h" className="t-display-lg max-w-[18ch] text-ink-inverse">
              {COPY.finalCta}
            </h2>
            <Link href="/sign-up" className="press inline-flex min-h-13 items-center gap-2 rounded-full bg-neon px-6 t-body-lg font-semibold text-on-neon shadow-glow-neon hover:brightness-105">
              {COPY.primaryCta}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-(--content-max) flex-wrap items-center justify-between gap-4 gutter py-8 t-body-sm text-ink-muted">
          <Wordmark />
          <nav aria-label="Footer">
            <ul className="flex gap-4">
              <li>
                <Link href="/sign-in" className="inline-flex min-h-11 items-center hover:underline">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="inline-flex min-h-11 items-center hover:underline">
                  Create account
                </Link>
              </li>
            </ul>
          </nav>
          <p>© {new Date().getFullYear()} Dueloop</p>
        </div>
      </footer>
    </div>
  );
}
