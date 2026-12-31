import type { Metadata } from "next";
import { Hind_Siliguri, IBM_Plex_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import {
  OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";
import { IconSprite } from "@/components/ui/icon-sprite";
import { themeInitScript } from "@/components/theme-toggle";

const bangla = Hind_Siliguri({
  subsets: ["bengali"],
  variable: "--font-bangla",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  // Only 800 is used anywhere (font-extrabold wordmarks in header/footer/
  // mobile-nav/hero; font-weight: 800 in globals.css) — 500/600/700 were
  // preloaded on every page but never rendered.
  weight: ["800"],
  display: "swap",
});
const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
  display: "swap",
  // Labels/numbers only — don't compete with the Bangla text font for
  // preload bandwidth on slow mobile connections; swap brings it in.
  preload: false,
});
export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: ["শিবচর", "নাগরিক প্রতিবেদন", "জনসেবা", "জবাবদিহিতা", "বাংলাদেশ"],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  // No canonical here: each page sets its own via `createPageMetadata`, and a
  // layout-level canonical would be inherited by pages that must not claim
  // the home URL (e.g. not-found). OG/Twitter defaults below are the fallback
  // for such pages; page metadata overrides them with its own title/URL.
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    images: [
      {
        url: absoluteUrl(OG_IMAGE.path),
        width: OG_IMAGE.width,
        height: OG_IMAGE.height,
        alt: OG_IMAGE.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl(OG_IMAGE.path)],
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  formatDetection: { telephone: false, address: false, email: false },
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" suppressHydrationWarning className={`${bangla.variable} ${manrope.variable} ${ibmPlexMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="overflow-x-hidden font-sans">
        <IconSprite />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
