# BHUMI ONE — Super Admin Dashboard UI

A responsive Next.js App Router dashboard starter for the BHUMI ONE real-estate SaaS platform.

## Included
- Super Admin sidebar and mobile drawer
- Platform KPI cards
- Organisation growth chart
- Subscription plan mix
- Recent organisations table
- Platform activity feed
- Responsive layout and reusable Card/Badge primitives in a shadcn/ui-inspired structure

## Requirements
- Node.js 20.9+ (Node 22 LTS recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000/dashboard

## Stack
- Next.js 15 App Router
- React 19 + TypeScript
- Tailwind CSS 4
- Lucide React
- Recharts
- Reusable UI primitives organised under `src/components/ui`

## Notes
- All dashboard values are mock/demo data. No backend or authentication is connected.
- Replace demo arrays in `src/components/dashboard/overview.tsx` with API responses when the Express backend is ready.
- Sidebar links and buttons are visual UI placeholders; wire them to routes/actions as each module is implemented.
- For production, add authentication, server-side RBAC, tenant isolation, audit logging, API validation, loading/error states and tests.
