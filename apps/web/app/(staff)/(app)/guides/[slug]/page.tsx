import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PERMISSIONS, ROLES } from "@dueloop/authz";
import { GUIDES, guideBySlug } from "@/features/guides/content";
import { requirePermission } from "@/lib/session";
import { cn } from "cn";

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = guideBySlug((await params).slug);
  return { title: g ? `${g.title} · Guides · Dueloop` : "Guides · Dueloop" };
}

const ROLE_LABEL = { owner: "Owner", accountant: "Accountant", collector: "Collector" } as const;

/** One guide: the list of guides on the left, numbered steps with "where in the app" links, notes, and who can do it. */
export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const ctx = await requirePermission("overview.view");
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  const index = GUIDES.findIndex((x) => x.slug === g.slug);
  const prev = GUIDES[index - 1];
  const next = GUIDES[index + 1];
  const perms = g.permissions.map((id) => PERMISSIONS.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => p !== undefined);

  return (
    <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="Guides" className="hidden lg:block">
        <div className="sticky top-24 grid gap-1">
          <Link href="/guides" className="mb-2 t-caption text-ink-muted hover:text-ink">
            All guides
          </Link>
          {GUIDES.map((x) => (
            <Link
              key={x.slug}
              href={`/guides/${x.slug}`}
              aria-current={x.slug === g.slug ? "page" : undefined}
              className={cn(
                "rounded-md px-2.5 py-1.5 t-body-sm transition-colors-fast",
                x.slug === g.slug ? "bg-sunken font-medium text-ink" : "text-ink-muted hover:text-ink",
              )}
            >
              {x.title}
            </Link>
          ))}
        </div>
      </nav>

      <article className="grid max-w-3xl gap-10">
        <header className="grid gap-3">
          <Link href="/guides" className="t-caption text-ink-muted hover:text-ink lg:hidden">
            All guides
          </Link>
          <h1 className="t-display-md text-ink">{g.title}</h1>
          <p className="t-body-lg text-ink-muted">{g.summary}</p>
        </header>

        <ol className="grid gap-0">
          {g.steps.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-4 pb-8 last:pb-0">
              <span className="relative flex justify-center">
                <span className="z-10 grid size-7 place-items-center rounded-full border border-line-strong bg-panel t-caption font-medium text-ink tabular-nums">{i + 1}</span>
                {i < g.steps.length - 1 ? <span aria-hidden="true" className="absolute top-7 bottom-[-2rem] w-px bg-line" /> : null}
              </span>
              <div className="grid gap-2 pt-0.5">
                <h2 className="t-heading-md text-ink">{s.title}</h2>
                <p className="t-body-md text-ink-muted">{s.body}</p>
                {s.where ? (
                  <Link href={s.where.href} className="group inline-flex w-fit items-center gap-1.5 t-body-sm font-medium text-link">
                    {s.where.label}
                    <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5" />
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        {g.notes?.length ? (
          <section aria-labelledby="notes-h" className="grid gap-3 rounded-xl border border-line bg-sunken p-5">
            <h2 id="notes-h" className="t-heading-sm text-ink">
              Good to know
            </h2>
            <ul className="grid gap-2 t-body-md text-ink-muted">
              {g.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {perms.length ? (
          <section aria-labelledby="who-h" className="grid gap-3">
            <h2 id="who-h" className="t-heading-sm text-ink">
              Who can do this
            </h2>
            <p className="t-body-sm text-ink-muted">
              You are signed in as {ROLE_LABEL[ctx.role].toLowerCase()}. The database checks the same rules on every change.
            </p>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full t-body-sm">
                <thead>
                  <tr className="border-b border-line bg-sunken text-left">
                    <th scope="col" className="px-4 py-2.5 font-medium text-ink-muted">
                      Action
                    </th>
                    {ROLES.map((r) => (
                      <th key={r} scope="col" className={cn("px-4 py-2.5 font-medium", r === ctx.role ? "text-ink" : "text-ink-muted")}>
                        {ROLE_LABEL[r]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {perms.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className="px-4 py-2.5 text-left font-normal text-ink">
                        {p.label}
                      </th>
                      {ROLES.map((r) => (
                        <td key={r} className="px-4 py-2.5 text-ink-muted">
                          {(p.roles as readonly string[]).includes(r) ? "Yes" : "No"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        <nav aria-label="More guides" className="grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link href={`/guides/${prev.slug}`} className="group grid gap-1 rounded-xl border border-line p-4 hover:border-line-strong">
              <span className="flex items-center gap-1.5 t-caption text-ink-muted">
                <ArrowLeft aria-hidden="true" className="size-3.5" /> Previous
              </span>
              <span className="t-body-md font-medium text-ink">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/guides/${next.slug}`} className="group grid gap-1 rounded-xl border border-line p-4 text-right hover:border-line-strong">
              <span className="flex items-center justify-end gap-1.5 t-caption text-ink-muted">
                Next <ArrowRight aria-hidden="true" className="size-3.5" />
              </span>
              <span className="t-body-md font-medium text-ink">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>
    </div>
  );
}
