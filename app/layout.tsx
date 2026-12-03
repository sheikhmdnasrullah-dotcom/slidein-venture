import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import FooterGate from "@/components/Footer/FooterGate";
import { SmoothScroll } from "@/components/SmoothScroll";
import { IntercomMessenger } from "@/components/IntercomMessenger";

import BackgroundWallpaper from "@/components/BackgroundWallpaper/BackgroundWallpaper";
import { displayFace } from "./fonts";
import { cn } from "@/lib/utils";
import { COMPANY_DESCRIPTION, COMPANY_TAGLINE, SITE_ORIGIN, SOCIAL_LINKS } from "@/lib/site";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: "SlideIn Venture",
  url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/brand/slidein-venture-monogram-512.png`,
  description: COMPANY_DESCRIPTION,
  slogan: COMPANY_TAGLINE,
  sameAs: SOCIAL_LINKS.map((link) => link.href),
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  openGraph: { images: [{ url: "/brand/website-og-image-1200x630.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", site: "@SlideIn_Venture", images: ["/brand/website-og-image-1200x630.png"] },
  title: "SlideIn Venture",
  description: COMPANY_DESCRIPTION,
  /* Brand icons live in /public (source + build: brand/favicon). Declared here, once, so
     there is no second favicon source: app/icon.svg was removed on purpose.
     ?v= busts browser favicon caches that still hold the old ribbon chip. */
  icons: {
    icon: [
      { url: "/favicon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon-32x32.png?v=3", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=3", sizes: "16x16", type: "image/png" },
      { url: "/favicon-96x96.png?v=3", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico?v=3", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest?v=3",
  appleWebApp: { title: "SlideIn Venture" },
};

/* One theme, so one colour. This is the paper the page is made of — it tells
   the browser what to tint form controls, the scrollbar and mobile chrome
   with, and it must track --color-paper-50 in app/styles/tokens.css.

   "only light", NOT "light" — and the difference is the whole fix.

   Mobile Chrome and Samsung Internet ship an "Auto Dark Theme" that
   algorithmically re-colours any page it decides is a light page. That is what
   reads as "the site goes dark on mobile": nothing in this codebase asked for
   it, no `dark:` class and no media query is involved, and it does not
   reproduce in a desktop browser at a phone width — the OS-level heuristic
   does it TO the page after CSS has finished.

   `color-scheme: light` only says "this page prefers light", which the
   auto-darkener is free to override; it reads that as a page that has simply
   never thought about dark mode, which is exactly its trigger condition. The
   documented opt-out is the `only` keyword: it declares light as the sole
   supported scheme and switches the algorithm off. Set here as the meta tag
   and again in globals.css on <html>, because the two are honoured by
   different engines. */
/* A reload starts the page from the top: the browser is told not to put the old position back.
   Going back and forward through history within a visit behaves as usual. */
const START_AT_TOP = `(function(){var h=history;if(!('scrollRestoration' in h))return;addEventListener('pagehide',function(){h.scrollRestoration='manual'});var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='reload'){h.scrollRestoration='manual';scrollTo(0,0)}addEventListener('load',function(){setTimeout(function(){h.scrollRestoration='auto'},60)})})()`;

export const viewport = {
  themeColor: "#f6f4f0",
  colorScheme: "only light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth" /* page changes jump to the top; in-page links stay smooth */
      suppressHydrationWarning
      className={cn(
        "font-sans",
        displayFace.variable
      )}
    >
      {/* Roles come from the CSS layer (body { font-family: var(--font-sans) }),
          not from a face className here — that is what keeps a single place
          responsible for which face plays which part.

          The hero's video card — and the /imagethumb.jpg it preloaded — is
          gone, and nothing else on the site references that asset. */}
      {/* AmbientEnvironment used to be mounted here, fixed behind the whole
          document. Stage 3 moved it into the hero band. A single wash running
          the full height of the page is the texture equivalent of one value
          from top to bottom — it flattened every band it crossed. Ambient
          light now belongs to the section that is the light source. */}
      <body className="antialiased">
        <script dangerouslySetInnerHTML={{ __html: START_AT_TOP }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <BackgroundWallpaper />
        <SmoothScroll />
        <IntercomMessenger />
        <Navbar />
        <main className="relative z-[1]">{children}</main>
        <FooterGate>
          <Footer />
        </FooterGate>
      </body>
    </html>
  );
}
