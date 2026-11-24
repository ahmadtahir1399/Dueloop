// Web fonts (§3.2), self-hosted by next/font at build time: no request to Google from the browser, so the CSP
// (font-src 'self') is unchanged. Verified in node_modules/next/dist/compiled/@next/font/dist/google/font-data.json:
// both families exist and accept weight "variable" (only the wght axis is used). Public link pages (/p, /o) do not
// load these: they keep the system font (low-bandwidth budget).
import { Inter } from "next/font/google";

export const fontBody = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap", weight: "variable" });

// One family for display and body (2026-11-25): Inter at weight 500 with tight tracking for headlines.
export const fontVariables = fontBody.variable;
