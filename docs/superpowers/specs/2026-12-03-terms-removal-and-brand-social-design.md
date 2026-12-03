# Terms removal, full name, S monogram and social footer — design

Date: 2026-12-03. Approved by founder in chat (approach A).

## Intent

Clean up the marketing site so the company is always named "SlideIn Venture", the legal terms area is gone, the approved S monogram owns small-brand surfaces (favicon, app icons, search logo), and every page ends with icon links to the official channels.

## Goals

- No `/terms` route, content, component, stylesheet, nav link or footer link remains.
- Standalone user-facing "SlideIn" becomes "SlideIn Venture" in the same typographic role.
- S monogram is the favicon, app icon and JSON-LD logo site-wide; the full wordmark stays only in the homepage header.
- A footer on every route carries the seven official social links with their own brand icons.

## Non-goals / anti-goals

- Do not alter the locked brand lines, design tokens, or the live-text nature of the wordmark.
- Do not rename URLs, handles, package names, folder names, code comments or test fixtures that contain "SlideIn".
- Do not use the `/posts/` LinkedIn variant supplied in chat; the canonical URL already in `lib/site.ts` wins.

## Constraints

Locked lines, verbatim and unchanged:

- Tagline: `Building AI-driven solutions for businesses`
- Company one-line description: `SlideIn Venture builds AI products and delivers AI solutions that help businesses understand and serve their customers.`

Site rules from `marketing-site/AGENTS.md`: zero invented copy, preserve the clean design system and tokens; read `node_modules/next/dist/docs/` before code changes. Next.js 16.4.6, React 19.2.4, Tailwind v4.

## Approaches considered

- **A (chosen):** surgical edits in existing components plus a public-asset swap. Keeps the live-text wordmark and all tokens; lowest risk.
- **B (rejected):** replace the header with the brand-kit SVG lockup. Reverses the documented live-text decision and adds an SVG asset to a system that deliberately has none in the header.

## Design

1. **Terms removal** — delete `app/terms/page.tsx`, `content/terms.ts`, `components/Terms/TermsDocument.tsx`, `app/styles/terms.css`; remove its `@import` in `globals.css`, the sitemap entry, the `NAV_SLOTS.links` entry, and the dead footer link.
2. **Name** — render "SlideIn Venture" in `LogoWordmark` using the existing `.wordmark` type role and accent dot; change standalone "SlideIn" in metadata, page titles, manifest, appleWebApp title and user-facing copy to "SlideIn Venture". Leave identifiers, URLs, comments and fixtures alone.
3. **Monogram** — copy `02_BRAND_KIT/06_Favicon_and_App_Icons/*` into `public/`, derive a 512×512 JSON-LD logo from the S monogram avatar, point `organizationJsonLd.logo` at it, set manifest name/short_name and theme, and bump every icon/manifest cache-buster from `?v=2` to `?v=3`. Homepage header keeps the full wordmark; no other header logo is used.
4. **Social footer** — mount `components/Footer/Footer.tsx` in the root layout, remove the Terms link from it, and add a bottom-bar icon row generated from `SOCIAL_LINKS` in `lib/site.ts`. Add the five missing brand glyphs to the existing hand-drawn `SocialGlyphs` set rather than using generic line icons.

## Verification

`npm run build`, `npm run lint`, `npx tsc --noEmit`, plus the project QA gate `python3 -I SLIDEIN_VENTURE_COMPANY_BIBLE/20_TEMPLATES/build/qa_check.py` (must keep gate 8 PASS).
