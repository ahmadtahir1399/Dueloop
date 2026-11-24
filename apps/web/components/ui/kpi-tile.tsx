import Link from "next/link";
import { cn } from "cn";

/**
 * KPI tile (§7.2): label, figure in the display face, sub-line; the whole tile links to a filtered list.
 * tone "bright": the one highlighted tile, a solid primary fill with on-primary text (4.5:1). No icons or glows.
 */
export function KpiTile({
  label,
  value,
  sub,
  href,
  testId,
  className,
  tone = "plain",
}: {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  href?: string;
  testId?: string;
  className?: string;
  tone?: "plain" | "bright";
}) {
  const bright = tone === "bright";
  const body = (
    <>
      <span className={cn("t-label", bright && "text-on-brand")}>{label}</span>
      <span className={cn("t-display-md break-words", bright ? "text-on-brand" : "text-ink")}>{value}</span>
      {sub ? <span className={cn("t-caption", bright ? "text-on-brand" : "text-ink-muted")}>{sub}</span> : null}
    </>
  );
  const cls = cn(
    "card-edge grid content-start gap-1.5 rounded-xl border p-5",
    bright ? "border-transparent bg-brand" : "border-line bg-panel",
    className,
  );
  return href ? (
    <Link href={href} data-testid={testId} className={cn(cls, "press transition-colors-fast", bright ? "hover:bg-brand-hover" : "hover:border-line-strong hover:shadow-elev-1")}>
      {body}
    </Link>
  ) : (
    <div data-testid={testId} className={cls}>
      {body}
    </div>
  );
}
