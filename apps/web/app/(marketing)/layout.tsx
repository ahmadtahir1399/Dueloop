import type { Metadata } from "next";
import { headers } from "next/headers";
import { connection } from "next/server";
import { ThemeProvider } from "@/components/theme-provider";
import { fontVariables } from "@/app/fonts";
import { COPY } from "@/features/landing/copy";
import "@/styles/globals.css";

// The public landing page root (S32). Indexable (the only page that is; route class "marketing" sends no
// X-Robots-Tag). Rendered per request so the proxy's CSP nonce reaches the scripts (CONFLICTS C-02): no database
// work, just HTML. Canonical/OG URLs only when an app URL is configured (Q23).
const site = process.env.PUBLIC_APP_URL ?? process.env.NEXT_PUBLIC_APP_URL;

export const metadata: Metadata = {
  title: COPY.metaTitle,
  description: COPY.sub,
  robots: { index: true, follow: true },
  ...(site ? { metadataBase: new URL(site), alternates: { canonical: "/" } } : {}),
  openGraph: {
    title: COPY.metaTitle,
    description: COPY.sub,
    type: "website",
    images: [{ url: "/landing/og-beat-7.png", width: 1200, height: 630, alt: "" }],
  },
};

// Theme: the landing page is dark in every theme (body.dark scopes the dark tokens, 2026-11-24); the provider stays so
// the stored choice and the CSP nonce behave as in the app (§3.1.4).
export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body className="dark min-h-svh bg-canvas font-sans text-ink antialiased">
        <ThemeProvider nonce={nonce}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
