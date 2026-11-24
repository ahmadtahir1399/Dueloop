import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";
import { AppFrame } from "@/features/landing/app-frame";

/**
 * S01/S02 frame (§4.3): the form on the page surface, and beside it the product itself (a still app window, example
 * data) on a sunken panel. No decoration. Below lg the panel is left out so the form comes first.
 */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col gap-12 bg-canvas gutter py-8 lg:px-16">
        <Link href="/" aria-label="Dueloop home" className="w-fit rounded-sm">
          <Wordmark />
        </Link>
        <main id="main" className="grid w-full max-w-sm content-center gap-6 lg:my-auto">
          {children}
        </main>
      </div>
      <div className="hidden content-center gap-8 border-l border-line bg-sunken px-12 py-16 lg:grid xl:px-20">
        <p className="t-heading-lg max-w-[24ch] text-ink">Polite reminders, clear records, and a person in charge of every decision.</p>
        <AppFrame />
      </div>
    </div>
  );
}
