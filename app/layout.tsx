import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { AuthProvider } from "../lib/auth-context";

// LIDS typefaces (docs/design-system.md §3): Inter for interface,
// IBM Plex Mono for financial identifiers, timestamps, and record IDs.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// GA4 Measurement ID for the ledgerahq.com web data stream.
// Hardcoded on purpose: rendered server-side in <head> so Google's tag detection
// (which reads the raw HTML) and crawlers see the snippet. Deliberately no env
// override so a stale NEXT_PUBLIC_* value on the hosting platform can never
// replace this with an older property.
const GA_MEASUREMENT_ID = "G-YXV6J1TX4F";

export const metadata: Metadata = {
  title: "Ledgera Global | Institutional Financial Intelligence",
  description:
    "Ledgera Global gives home services and industrial contractors institutional visibility into profit leakage, cash flow, technician efficiency, and recovery automation, so they can stop losing money and start scaling.",
  keywords: [
    "home services",
    "HVAC",
    "electrical",
    "plumbing",
    "financial intelligence",
    "profit leakage",
    "cash flow",
    "contractor platform",
    "recovery automation",
    "ledgera",
  ],
  openGraph: {
    title: "Ledgera Global | Institutional Financial Intelligence",
    description:
      "Real-time profit leakage detection, cash flow visibility, and recovery automation for home services and industrial contractors.",
    type: "website",
    siteName: "Ledgera Global",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ledgera Global | Institutional Financial Intelligence",
    description:
      "Real-time profit leakage detection, cash flow visibility, and recovery automation for home services and industrial contractors.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `,
          }}
        />
      </head>
      <body
        className={`${inter.variable} ${plexMono.variable} font-sans antialiased`}
      >
        <AuthProvider>{children}</AuthProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
