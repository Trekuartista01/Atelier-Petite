import localFont from "next/font/local";

// Faces extracted from the client's Baskerville.ttc (see design/source/), converted to woff2.
// TODO(client): confirm a webfont licence for Baskerville (the macOS face is Monotype/Apple licensed).
export const baskerville = localFont({
  src: [
    { path: "./fonts/Baskerville.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Baskerville-Italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/Baskerville-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Baskerville-SemiBold-Italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/Baskerville-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-baskerville",
  display: "swap",
  fallback: ["Georgia", "serif"],
});
