@AGENTS.md

# SlideIn Venture website (rewritten 2026-12-26)

Public site for SlideIn Venture and its one product, HyperSo: an AI intelligence layer for physical businesses on their existing CCTV. It is not an email, outreach or video editing business. The company master plan (`../../SLIDEIN_VENTURE_ONE_MASTER_PLAN.md`) wins over any wording here.

- Stack: Next.js (App Router), React, TypeScript, Tailwind v4. Tokens in `app/styles/tokens.css`.
- Routes: `/`, `/hyperso`, `/hyperso/use-cases`, `/hyperso/pricing`, `/contact`, `/connect`, `/design-system`. Redirects in `next.config.ts`.
- Copy lives in `content/*.ts`. Some internal ids (`outreach`, `qualify`) are old names for robot animation stages; the visible text is current.
- Commands: `npm run dev`, `npm run build`, `npm run lint`.
- Deploy: GitHub `slidein-venture` to Vercel. Pushing is outward facing: confirm first.
- Never invent customers, metrics, case studies or claims.
