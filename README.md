# Crisis Aid Coordination Agent (Fresh)

Minimal Next.js + Stripe + Prisma app.

## Setup
1) Copy `.env.example` to `.env.local` and fill keys.
2) Install deps: `npm i` (or `pnpm i`)
3) DB: `npx prisma generate --schema=prisma/schema.prisma && npx prisma db push --schema=prisma/schema.prisma && npx prisma db seed`
4) Dev: `npm run dev`
5) Webhooks: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` then paste `whsec_...` into `.env.local`.

