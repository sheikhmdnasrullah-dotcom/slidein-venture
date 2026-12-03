# Terms removal, full name, S monogram and social footer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove `/terms`, use "SlideIn Venture" everywhere it is written, make the S monogram the preferred small-brand mark, and add an icon-led social footer.

**Architecture:** Edits stay inside the existing `marketing-site` Next.js app. Live-text wordmark and Tailwind token system are preserved; a brand-kit icon set is copied into `public/` and cache-busted; one existing footer component is remounted and extended with brand glyphs.

**Tech Stack:** Next.js 16.4.6 App Router, React 19.2.4, TypeScript 5, Tailwind v4, `lucide-react`/hand-drawn SVG glyphs, `sharp` for asset resize.

**Spec:** `docs/superpowers/specs/2026-12-03-terms-removal-and-brand-social-design.md`

## Global Constraints

- Locked, verbatim: tagline `Building AI-driven solutions for businesses`; description `SlideIn Venture builds AI products and delivers AI solutions that help businesses understand and serve their customers.` No changes to these strings or their consumers.
- Canonical social URLs come from `lib/site.ts` `SOCIAL_LINKS`; the `/posts/` LinkedIn URL in chat is not used.
- No invented copy, metrics, clients or claims (`marketing-site/AGENTS.md`).
- Preserve existing type tokens, tone contract, and live-text wordmark approach.
- Read `node_modules/next/dist/docs/` before code edits; follow deprecation notices.

## Review Focus

- Stale `/terms` links or routes after deletion — no 404 target or nav/footer link may remain.
- Double naming ("SlideIn Venture Venture") in copy/metadata.
- Broken external URLs/handles from a blunt text replacement.
- Chrome still showing the old ribbon favicon after deployment.
- Footer glyphs that are generic line icons instead of recognisable brand marks.

---

### Task 1: Remove the terms area

**Files:**
- Delete: `app/terms/page.tsx`, `content/terms.ts`, `components/Terms/TermsDocument.tsx`, `app/styles/terms.css`
- Modify: `app/globals.css` (remove the terms.css import), `app/sitemap.ts` (remove `/terms` entry), `content/home.ts` (remove Terms nav slot), `components/Footer/Footer.tsx` (remove Terms link)

**Interfaces:** `NAV_SLOTS.links` consumed by `Navbar.tsx`; `SITE_ORIGIN` from `lib/site.ts`.

- [ ] **Step 1: Delete the four terms files and remove their import**
- [ ] **Step 2: Remove the `/terms` nav slot, sitemap entry and footer link**
- [ ] **Step 3: Verify no source reference to `/terms` remains**

Run: `rg -n "/terms|TermsDocument|TERMS_META|terms\.css" app components content docs || true`
Expected: no live-code matches; stale documentation-only mentions are acceptable.

- [ ] **Step 4: Commit** `git add -A && git commit -m "remove terms route and links"`

### Task 2: Use the full company name in copy and metadata

**Files:**
- Modify: `components/Brand/Logo.tsx`, `app/layout.tsx`, `public/site.webmanifest`, page metadata in `app/*/page.tsx`, `app/portfolio/layout.tsx`, `content/pricing.ts`, `content/workflowCaptions.ts`, `content/useCases.ts`, `components/Navbar/Navbar.tsx`, `components/Hero/StoryModal.tsx`, `components/Story/CaptionBand.tsx`, `components/Sections/UseCasesSection.tsx`, `components/Sections/ServerBoundarySection.tsx`, `components/Framework/FrameworkDiagram.tsx`, `components/PitchDeck/*.tsx`, `components/Hero/story/storyModel.ts`, `content/process-sections-c.ts`, `content/process-delivery-a.ts`

**Interfaces:** `LogoWordmark` keeps props `{ className?, size? }`; `.wordmark*` CSS role unchanged.

- [ ] **Step 1: Update `LogoWordmark` to render "SlideIn Venture" in the existing wordmark spans and accessible name; keep the dot accent**
- [ ] **Step 2: Replace standalone "SlideIn" with "SlideIn Venture" in the listed user-facing files only**
- [ ] **Step 3: Verify no standalone user-facing "SlideIn" remains and no double name exists**

Run: `rg -n "SlideIn Venture Venture" app components content public || true` and `npm run lint`
Expected: no double-name matches; lint passes.

- [ ] **Step 4: Commit** `git add -A && git commit -m "use full company name across site copy and metadata"`

### Task 3: Make the S monogram the preferred small-brand mark

**Files:**
- Copy into `public/`: all files from `02_BRAND_KIT/06_Favicon_and_App_Icons/`
- Modify: `public/site.webmanifest`, `app/layout.tsx` (icon URLs `?v=3`, `appleWebApp.title`, JSON-LD `logo`)
- Create: `public/brand/google-organization-logo-512.png` from `SLIDEIN_VENTURE_DIGITAL_PRESENCE/05_VISUAL_ASSETS/COMPANY_AVATARS/slidein-venture-monogram-avatar-PROVISIONAL-1024.png`, resized to 512×512 with `sharp`

**Interfaces:** `SITE_ORIGIN`, `COMPANY_*` unchanged; JSON-LD `logo` stays a `${SITE_ORIGIN}/brand/...` URL.

- [ ] **Step 1: Copy the monogram icon set and resize the JSON-LD logo asset**
- [ ] **Step 2: Update manifest name/short_name/theme/icons and layout icon versions to `?v=3`**
- [ ] **Step 3: Verify no old ribbon asset is referenced in source**

Run: `rg -n "v=2|google-organization-logo-512" app public | head`
Expected: only the new logo filename; no `v=2`.

- [ ] **Step 4: Commit** `git add -A && git commit -m "adopt S monogram favicon and search logo"`

### Task 4: Mount social footer with brand icons

**Files:**
- Modify: `app/layout.tsx` (mount `Footer` after `<main>`), `components/Footer/Footer.tsx` (remove Terms link, add social row), `content/contact.ts` (extend `SocialId`), `components/Contact/SocialGlyphs.tsx` (add five brand glyphs and colours)
- Consumes: `SOCIAL_LINKS` from `lib/site.ts`

- [ ] **Step 1: Extend `SocialId` and `SOCIAL_BRAND`, add filled paths for YouTube, Instagram, X, Facebook and Crunchbase**
- [ ] **Step 2: Add an accessible icon-link row to `Footer.tsx` driven by `SOCIAL_LINKS`**
- [ ] **Step 3: Mount `Footer` in the root layout for every route**
- [ ] **Step 4: Verify build, lint and typecheck**

Run: `npm run build && npm run lint && npx tsc --noEmit`
Expected: all pass.

- [ ] **Step 5: Commit** `git add -A && git commit -m "add social icon footer"`

### Task 5: Project QA gate

- [ ] **Step 1: Run the Bible QA gate from the workspace root**

Run: `python3 -I SLIDEIN_VENTURE_COMPANY_BIBLE/20_TEMPLATES/build/qa_check.py`
Expected: gate 8 PASS; no new FAIL.
