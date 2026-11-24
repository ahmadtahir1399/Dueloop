import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { GUIDES } from "@/features/guides/content";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "Guides · Dueloop" };

/** Guides index: every guide, with its one-line summary and step count. Readable by every role. */
export default async function GuidesPage() {
  await requirePermission("overview.view");
  return (
    <div className="grid gap-8">
      <PageHeader title="Guides" description="How Dueloop works, step by step, with links to the screens where each thing happens." />
      <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
        {GUIDES.map((g, i) => (
          <li key={g.slug} className="bg-panel">
            <Link href={`/guides/${g.slug}`} className="group grid h-full content-start gap-2 p-6 transition-colors-fast hover:bg-sunken">
              <span className="t-caption text-ink-muted tabular-nums">
                {String(i + 1).padStart(2, "0")} · {g.steps.length} steps
              </span>
              <span className="t-heading-md text-ink group-hover:text-link">{g.title}</span>
              <span className="t-body-md text-ink-muted">{g.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
