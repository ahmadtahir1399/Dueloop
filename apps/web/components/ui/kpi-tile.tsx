import Link from "next/link";
import { cn } from "cn";

/**
 * KPI tile (§7.2): label, figure in the display face, sub-line; the whole tile links to a filtered list.
 * tone "bright" (2026-11-24 look): a sky-blue gradient tile with on-primary text (both gradient ends pass 4.5:1 with
 * it) and an optional icon in a frosted badge.
 */
export function KpiTile({
  label,
  value,
  sub,
  href,
  testId,
  className,
  tone = "plain",
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  href?: string;
  testId?: string;
  className?: string;
  tone?: "plain" | "bright";
  icon?: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}) {
  const bright = tone === "bright";
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className={cn("t-label", bright && "text-on-brand")}>{label}</span>
        {Icon ? (
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", bright ? "bg-on-brand/15 text-on-brand" : "bg-brand-soft text-brand-soft-ink")}>
            <Icon aria-hidden className="size-4" />
          </span>
        ) : null}
      </span>
      <span className={cn("t-display-md break-words", bright ? "text-on-brand" : "text-ink")}>{value}</span>
      {sub ? <span className={cn("t-caption", bright ? "text-on-brand" : "text-ink-muted")}>{sub}</span> : null}
    </>
  );
  const cls = cn(
    "card-edge grid content-start gap-1.5 rounded-2xl border p-5",
    bright ? "border-transparent bg-linear-to-br from-brand to-brand-hover shadow-glow-brand" : "border-line bg-panel",
    className,
  );
  return href ? (
    <Link href={href} data-testid={testId} className={cn(cls, "press transition-colors-fast", bright ? "hover:brightness-110" : "hover:border-line-strong hover:shadow-elev-1")}>
      {body}
    </Link>
  ) : (
    <div data-testid={testId} className={cls}>
      {body}
    </div>
  );
}
