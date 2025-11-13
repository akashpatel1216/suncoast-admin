# Suncoast LiveScan Admin Viewer

A read-only Next.js dashboard for Suncoast LiveScan staff to review, toggle, and export booking data that already lives inside Supabase.

## Features

- **Instant access** – Launch directly into the dashboard (no login) for internal use on trusted machines.
- **Upcoming & past views** – One-click toggle to switch between upcoming appointments and historical records.
- **Rich appointment table** – Customer contact, service/ORI details, payment state, location, and schedule at a glance.
- **CSV export** – Download the current view (upcoming or past) for reporting or offline review.
- **Polished UI** – Responsive, accessible, and production-ready layout built with Tailwind CSS.

## Prerequisites

- Supabase project that already contains the `customers`, `booked_slots`, and `upcoming_appointments` tables from `supabase/schema.sql`.

## 1. Install dependencies

```bash
npm install
```

## 2. Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

- The service role key is **only** used on the server to run read-only queries across the joined tables. Never expose it to the public internet.

## 3. Run locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) (Next.js falls back to another free port if 3000 is busy). The dashboard is available immediately.

## Project structure

```
suncoast-admin/
├── app/
│   ├── (dashboard)/            # Dashboard layout and page
│   ├── api/export/             # CSV export route
│   ├── globals.css             # Global styling
│   └── layout.tsx              # Root layout + font setup
├── components/
│   └── appointments/           # Filters, table, detail drawer, export button
├── lib/
│   ├── appointments.ts         # Supabase data utilities + CSV generator
│   ├── supabase.ts             # Shared types
│   └── supabaseServer.ts       # Service-role Supabase helper
├── database-setup.sql          # Reference schema
├── package.json
└── tsconfig.json
```

## Deployment

1. Push the repo to GitHub (or similar).
2. Deploy to Vercel (recommended) or any Next.js-compatible host.
3. Configure the environment variables in the hosting dashboard.
4. Restrict access to the deployed URL through VPN, IP allow-listing, or similar, since the app is intentionally unauthenticated.
5. Ensure Supabase Row Level Security policies only allow the service-role key to read the required tables.

## Security notes

- The dashboard runs read-only queries using the service-role key server-side; no mutations are implemented.
- Because there is no login, host the dashboard only in trusted environments (internal network or protected deployment).
- The CSV export route inherits the same server-side access and respects the active filters.

## Supabase schema reference

The viewer expects the schema outlined in `database-setup.sql`:

- `customers`: customer profile captured at booking time
- `booked_slots`: time slots with start/end, location, status, ORI
- `upcoming_appointments`: links customers to booked slots, plus service, notes, and payment flag

No additional migrations are required for read-only access.
