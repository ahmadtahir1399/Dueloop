import Link from "next/link";
import { FluidShapes } from "@/components/ui/fluid-shapes";
import { Wordmark } from "@/components/ui/wordmark";

/**
 * S01/S02 frame (§4.3): the form column on a light surface with fluid sky shapes in two corners, and the hero column
 * on the deep-sky surface with the landing page's silk artwork (a static image; no WebGL here, §6.2.8).
 * Tablet: a 240 px band above the form; mobile: 160 px.
 */
export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,520px)_1fr] lg:grid-rows-1">
      <div className="relative isolate order-2 flex flex-col gap-10 overflow-hidden bg-panel gutter py-8 lg:order-1 lg:px-12">
        <FluidShapes className="absolute -top-6 -right-16 -z-10 w-56 opacity-90 sm:w-72" />
        <FluidShapes corner="bottom-left" className="absolute -bottom-10 -left-20 -z-10 w-52 opacity-80 sm:w-64" />
        <Link href="/" aria-label="Dueloop home" className="w-fit rounded-sm">
          <Wordmark />
        </Link>
        <main id="main" className="grid w-full max-w-sm content-center gap-6 self-center pb-16 lg:my-auto">
          {children}
        </main>
      </div>
      <div className="on-inverse relative isolate order-1 flex h-40 flex-col items-center justify-center overflow-hidden bg-inverse bg-sky-glow md:h-60 lg:order-2 lg:h-auto">
        <img
          src="/landing/silk-hero.webp"
          alt=""
          aria-hidden="true"
          width={1400}
          height={1600}
          className="silk-float pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-auto max-w-none opacity-90"
        />
        <div className="hidden max-w-sm gap-3 self-start px-12 lg:grid">
          <p className="t-label text-neon">Dueloop</p>
          <p className="t-display-lg text-ink-inverse">Polite reminders. Clear records. People in charge.</p>
        </div>
      </div>
    </div>
  );
}
