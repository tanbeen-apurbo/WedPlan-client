# WedPlan — Client

A wedding-planning marketplace built with **Next.js 16 (App Router)**, React 19,
TypeScript and Tailwind CSS v4. Couples discover and book wedding services;
vendors publish and manage listings; admins review the whole platform.

All data and authentication come from the Express API in the sibling
`hireloop-server` repository — this app has **no API routes and no server
actions**.

## Features

### Public
- Editorial landing page: hero, six featured services, category bento grid,
  “why WedPlan”, how-it-works, featured vendors, testimonials and CTA.
- Browse page with text search, category filter, location filter, price range,
  sorting and pagination-friendly layout.
- Light/dark theme (class based, `next-themes`, keyboard shortcut `d`).
- Motion-powered reveal animations, responsive down to 360px, accessible focus
  states, reduced-motion support.

### Customer
- Sign up / sign in with email + password or Google.
- Private service details (gallery, pricing, vendor info, reviews-style info).
- Booking request form with event date, location and message.
- Customer dashboard: request stats, booking list with status tabs, cancel
  pending requests, profile settings.

### Vendor
- Vendor dashboard with listing and request stats.
- Publish services (name, category, description, price, location, up to six
  ImgBB-hosted photos) — new listings enter `pending` review.
- Edit/delete own services, pause availability.
- Accept or reject booking requests.
- Free plan capped at **3 active services**; Premium removes the cap and adds a
  Premium badge. Upgrade happens through Stripe Checkout and is verified
  server-side.

### Admin
- Platform overview: users, vendors, customers, services, pending reviews,
  booking volume, verified Premium revenue.
- User management: search, role filters, block/unblock (blocking revokes all
  sessions). Admin accounts cannot be blocked.
- Service moderation: search, status filters, approve/reject/delete.
- Read-only transaction ledger of Stripe-verified Premium payments.

### UX details
- Every async view has loading, empty, error and retry states.
- Toast feedback via `sonner` (no `alert()` anywhere).
- Custom confirm dialog for destructive actions.
- Dedicated `/payment/success`, `/payment/cancel`, `/unauthorized`, 404 and
  route-error pages.

## Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.4 (App Router, Turbopack) |
| Language | TypeScript strict |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens in `app/globals.css`) |
| Primitives | shadcn/ui `base-nova` preset on **Base UI** (`render={<Tag />}`) |
| Auth client | `better-auth/react` pointed at the Express API |
| Animation | `motion/react` |
| Toasts | `sonner` |
| Icons | `lucide-react` + a few inline SVGs |
| Fonts | Fraunces (display) + Manrope (body) via `next/font/google` |

## Getting started

```bash
npm install
cp .env.example .env        # then edit if your API is not on :5000
npm run dev                 # http://localhost:3000
```

The API must be running first:

```bash
cd ../hireloop-server
npm install
npm run seed                # demo accounts + services
npm run dev                 # http://localhost:5000
```

### Environment variables

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | yes | `http://localhost:5000` | Base URL of the Express API (REST + Better Auth) |

No secrets belong in this app. Stripe, MongoDB, Google and ImgBB credentials
live only on the server.

### Scripts

```bash
npm run dev        # dev server (Turbopack)
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint flat config
npm run typecheck  # tsc --noEmit
npm run format     # Prettier for ts/tsx
```

## Routes

| Route | Access | Notes |
| --- | --- | --- |
| `/` | public | Landing page |
| `/services` | public | Browse, search, filter, sort |
| `/services/[id]` | signed in | Redirects to `/sign-in?redirect=…` when logged out |
| `/sign-in`, `/sign-up` | public | Google button + role picker on signup |
| `/dashboard` | signed in | Sends each role to its home |
| `/dashboard/customer`, `/bookings` | customer | Overview and requests |
| `/dashboard/vendor`, `/services`, `/services/new`, `/services/[id]/edit`, `/bookings`, `/subscription` | vendor | Listing + request management, upgrade |
| `/dashboard/admin`, `/users`, `/services`, `/transactions` | admin | Moderation and ledger |
| `/dashboard/settings` | signed in | Profile, avatar upload, bio |
| `/payment/success`, `/payment/cancel` | signed in | Stripe return pages |
| `/unauthorized` | public | Role/blocked explanation |

## Authentication flow

- `lib/auth-client.ts` creates the Better Auth client with
  `baseURL = NEXT_PUBLIC_API_URL`, `basePath = "/api/auth"` and
  `credentials: "include"`.
- Session cookies are set by the Express server. In development they are
  `SameSite=Lax`; production uses `SameSite=None; Secure` for cross-site
  frontends.
- The dashboard layout guards routes client-side and redirects blocked accounts
  to `/unauthorized?reason=blocked`.
- Google OAuth: the authorized redirect URI registered in Google Cloud must be
  `${BETTER_AUTH_URL}/api/auth/callback/google` (e.g.
  `http://localhost:5000/api/auth/callback/google`).

## Premium upgrade (no webhooks)

1. Vendor clicks **Upgrade** → `POST /api/stripe/create-checkout-session`.
2. Stripe Checkout redirects back to `/payment/success?session_id=…`.
3. The page calls `POST /api/stripe/verify-payment`; the **server** retrieves the
   session from Stripe and validates mode, completion, payment status, owner
   metadata, price ID and quantity before flipping `premium` to `true`.
4. `/payment/cancel` simply confirms that nothing was charged.

The success page never trusts URL parameters alone and is safe to refresh —
verification is idempotent on the server.

## Project structure

```
app/                 routes (App Router)
  dashboard/         role dashboards (customer, vendor, admin, settings)
  services/          public browse + private details
  payment/           Stripe return pages
components/
  auth/              auth forms, image upload
  dashboard/         shell + role-specific views
  home/              landing sections
  payment/           success/cancel states
  services/          browse + cards
  site/              navbar, footer, brand, theme toggle
  ui/                Base UI primitives (button, input, dialog, …)
hooks/               use-api, use-mounted
lib/                 api client, auth client, roles, config, types
```

## Deployment

1. Deploy the server first (Render/Railway/Fly/Render) and note its HTTPS URL.
2. Set `NEXT_PUBLIC_API_URL` to that URL in Vercel (or your host) and redeploy.
3. On the server, set `CLIENT_URL` / `CLIENT_URLS` to the deployed frontend
   origin so CORS and Better Auth trusted origins accept it.
4. Add the production Google redirect URI on the server's auth URL.
5. Keep Stripe success/cancel URLs in sync — the server derives them from
   `CLIENT_URL`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@wedplan.com` | `Admin1234` |
| Premium vendor | `studio@wedplan.com` | `Studio1234` |
| Free vendor | `vendor@wedplan.com` | `Vendor1234` |
| Customer | `customer@wedplan.com` | `Customer1234` |

Seed them with `npm run seed` in the server repository.
