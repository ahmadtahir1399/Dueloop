import Link from "next/link";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/wordmark";
import { AppFrame } from "@/features/landing/app-frame";
import { Benefits } from "@/features/landing/benefits";
import { COPY } from "@/features/landing/copy";
import { LandingHeader } from "@/features/landing/landing-header";
import { StoryWrapper } from "@/features/landing/story";
import { createClient } from "@/lib/supabase/server";
import { cn } from "cn";

/**
 * S32 Landing page (§4.9). Signed-in visitors go to Overview (§10.2 item 7, the existing session check). Every
 * call to action is a link (no forms). Pricing is not rendered (Q18); legal links only if they exist (Q19: none).
 * Look (2026-11-24, after the taste-skill rules): neutral page, one accent, sentence-case labels, solid buttons,
 * the product shown as itself (a live app window), no decorative icons, badges, gradients or glows. Light and dark.
 * No logos, statistics or testimonials.
 */
export default async function LandingPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/overview");

  const intro = (
    <>
      <h2 id="how" tabIndex={-1} className="t-display-lg max-w-[16ch] text-ink">
        From import to paid in seven steps
      </h2>
      <p className="t-body-lg max-w-[52ch] text-ink-muted">Each step is a rule you can read. Every decision about money stays with a person.</p>
    </>
  );

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <a href="#main" className="sr-only z-(--z-skip-link) rounded-md bg-panel px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <LandingHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <section id="top" aria-labelledby="hero-h" className="border-b border-line">
          <div className="mx-auto grid max-w-(--content-max) items-center gap-12 gutter pt-28 pb-16 lg:grid-cols-12 lg:gap-10 lg:pt-36 lg:pb-24">
            <div className="grid content-center gap-6 lg:col-span-5">
              <h1 id="hero-h" className="t-display-xl max-w-[14ch] text-ink">
                {COPY.h1}
              </h1>
              <p className="t-body-lg max-w-[46ch] text-ink-muted">{COPY.sub}</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}>
                  {COPY.primaryCta}
                </Link>
                <a href="#how" className="inline-flex min-h-11 items-center justify-center t-body-md font-semibold text-link underline-offset-4 hover:underline">
                  {COPY.secondaryCta}
                </a>
              </div>
              <p className="t-body-sm text-ink-muted">Email and WhatsApp reminders. Payments go through your own Stripe account. {COPY.trust.split(". ")[0]}.</p>
            </div>
            <AppFrame live className="lg:col-span-7" />
          </div>
        </section>

        <Benefits />

        <StoryWrapper hero={intro} steps={COPY.steps} />

        <section id="safety" aria-labelledby="safety-h" className="border-t border-line">
          <div className="mx-auto grid max-w-(--content-max) gap-12 gutter pt-28 pb-20 md:pt-32">
            <h2 id="safety-h" tabIndex={-1} className="t-display-lg max-w-[20ch]">
              {COPY.safetyH2}
            </h2>
            <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
              {COPY.safety.map((s) => (
                <li key={s.title} className="grid content-start gap-2 border-t border-line-strong pt-5">
                  <h3 className="t-heading-sm text-ink">{s.title}</h3>
                  <p className="t-body-md text-ink-muted">{s.body}</p>
                </li>
              ))}
            </ul>
            <p className="t-body-md text-ink-muted">{COPY.safetyInline.join(", ")}.</p>
          </div>
        </section>

        <section id="payments" aria-labelledby="payments-h" className="border-t border-line">
          <div className="mx-auto grid max-w-(--content-max) grid-cols-1 items-center gap-12 gutter pt-28 pb-20 md:pt-32 lg:grid-cols-12 [&>*]:min-w-0">
            <div className="grid gap-4 lg:col-span-6">
              <h2 id="payments-h" tabIndex={-1} className="t-display-lg">
                {COPY.paymentsH2}
              </h2>
              <p className="t-body-lg max-w-[56ch] text-ink-muted">{COPY.paymentsBody}</p>
            </div>
            <figure className="grid gap-5 rounded-xl border border-line bg-panel p-6 lg:col-span-5 lg:col-start-8" aria-label="Example: every receipt balances">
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
              <p className="flex items-center gap-2 t-body-sm text-ink">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-success-ink" /> Paid
              </p>
              <figcaption className="t-caption text-ink-muted">Example figures.</figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="channels-h" className="border-t border-line">
          <div className="mx-auto grid max-w-(--content-max) gap-12 gutter py-20 lg:grid-cols-2">
            <div className="grid content-start gap-5">
              <h2 id="channels-h" className="t-heading-lg">
                Channels and AI
              </h2>
              <ul className="divide-y divide-line border-y border-line t-body-md">
                {COPY.channels.map((c) => (
                  <li key={c} className="py-3 text-ink">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid content-start gap-5">
              <h2 className="t-heading-lg">Team roles</h2>
              <dl className="divide-y divide-line border-y border-line t-body-md">
                {COPY.roles.map((r) => (
                  <div key={r.role} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 py-3">
                    <dt className="font-semibold text-ink">{r.role}</dt>
                    <dd className="text-ink-muted">{r.text.charAt(0).toUpperCase() + r.text.slice(1)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-h" className="border-t border-line">
          <div className="mx-auto grid max-w-(--content-max) gap-12 gutter pt-28 pb-20 md:pt-32 lg:grid-cols-12">
            <h2 id="faq-h" tabIndex={-1} className="t-display-lg lg:col-span-4">
              Questions
            </h2>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-8">
              {COPY.faq.map((f) => (
                <div key={f.q} className="grid content-start gap-2">
                  <dt className="t-heading-sm text-ink">{f.q}</dt>
                  <dd className="t-body-md text-ink-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="cta-h" className="on-inverse bg-inverse text-ink-inverse">
          <div className="mx-auto flex max-w-(--content-max) flex-col items-start justify-between gap-6 gutter py-20 md:flex-row md:items-center">
            <h2 id="cta-h" className="t-display-lg max-w-[18ch]">
              {COPY.finalCta}
            </h2>
            <Link href="/sign-up" className="press inline-flex min-h-13 w-full items-center justify-center rounded-md bg-ink-inverse px-6 t-body-lg font-semibold text-inverse hover:opacity-90 sm:w-auto">
              {COPY.primaryCta}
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
