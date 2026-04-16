# Neuralis-Black-geo

Next.js 14 + TypeScript SaaS starter prepared for:

- local development
- Vercel deployment
- CI typecheck/lint/build
- free-tier audit API + paid-tier scaffolding hooks (Clerk + Stripe optional)

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- CSS modules
- Anthropic SDK (`@anthropic-ai/sdk`) for `/api/audit`

## Quick Start (Local)

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Required / Optional Environment Variables

Create `.env.local` from `.env.example`.

- `ANTHROPIC_API_KEY` (server-only): required only for live Anthropic calls.
  - If missing, `/api/audit` runs in safe stub mode.
- `ANTHROPIC_MODEL` (server-only, optional): defaults to `claude-3-haiku-20240307`.
- `NEXT_PUBLIC_APP_URL` (public): app URL used in metadata. Defaults safely to `http://localhost:3000`.
- `FREE_TIER_RATE_LIMIT` (optional): free-tier requests per minute per IP (default `10`).

Paid-tier scaffolding (optional, non-breaking):

- `CLERK_SECRET_KEY`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`

When all paid-tier env vars are present, middleware/route scaffolding enables paid-tier gating hooks for `/api/audit`.

## Scripts

- `npm run dev` - run local dev server
- `npm run build` - production build
- `npm run start` - start production server
- `npm run lint` - ESLint checks
- `npm run typecheck` - TypeScript checks (`tsc --noEmit`)

## CI

Workflow: `.github/workflows/ci.yml`

- runs on push to `main`/`develop` and PRs to `main`
- uses Node 20 + npm cache
- runs `npm ci`, `typecheck`, `lint`, `build`
- sets `NEXT_PUBLIC_APP_URL=http://localhost:3000`
- does **not** require `ANTHROPIC_API_KEY` at build time

## Vercel Deployment

No `vercel.json` is required for this setup.

Set these environment variables in Vercel:

- `NEXT_PUBLIC_APP_URL` (recommended to your production URL)
- `ANTHROPIC_API_KEY` (if enabling live audit model calls)
- `FREE_TIER_RATE_LIMIT` (optional)
- Clerk/Stripe variables (optional, for paid-tier scaffolding)

## API

`POST /api/audit`

Request body:

```json
{
  "content": "text to audit",
  "requiredTier": "free"
}
```

- Free tier: in-memory rate limited per minute per IP.
- Paid tiers (`pro`, `enterprise`): scaffolded checks are env-gated and optional.

## License

This repository is licensed under the MIT License. See [LICENSE](./LICENSE).
