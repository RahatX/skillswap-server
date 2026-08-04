# SkillSwap

SkillSwap is a full-stack freelance micro-task marketplace for focused,
one-time work. Clients publish clear briefs, freelancers submit proposals,
clients hire through Stripe Checkout, and administrators moderate the whole
platform.

**Live website:** [https://skillswap-rahatx.vercel.app/](https://skillswap-rahatx.vercel.app/)

## Purpose

SkillSwap gives small teams and independent clients a shorter path from “we
need help” to finished work. It combines a public marketplace with
role-specific workspaces for clients, freelancers, and administrators.

## Key features

- Better Auth email/password authentication and Google OAuth
- Client, freelancer, and admin role-based access
- Signed JWT stored in a secure HTTPOnly cookie for `/dashboard/*` route guards
- Persistent sessions that survive private-page refreshes
- Blocked-account checks at login and on every protected API request
- Database-backed home page, tasks, freelancers, statistics, and reviews
- Title search and category filtering that work together
- Server-side task pagination with a hard maximum of nine records per request
- Client task CRUD with proposal-aware deletion rules
- One proposal per freelancer per task
- Proposal acceptance through Stripe-hosted Checkout
- Secure, idempotent Stripe session confirmation and webhook fulfillment
- Freelancer project tracking and URL-based deliverable submission
- Earnings, payment history, public profiles, ratings, and reviews
- Two-way completed-project reviews for freelancers and clients
- Private freelancer task bookmarks with a saved-jobs dashboard
- Near-real-time proposal, payment, delivery, and review notifications
- Admin user blocking, freelancer verification, task moderation, and
  transaction history
- Responsive dashboards with mobile navigation
- Persistent light/dark theme
- Custom loading, empty, error, and 404 states

## Technology and packages

- Next.js 16 App Router, React 19, and TypeScript
- MongoDB native driver
- Better Auth with the MongoDB adapter
- Stripe Checkout and verified webhooks
- Zod request/form validation
- Lucide React icons
- Animate.css transitions
- ESLint with Next.js Core Web Vitals rules

The frontend and backend live in one deployable Next.js application. API route
handlers are under `app/api`, so browser requests remain same-origin and do not
need a permissive CORS policy.

## Main routes

| Area | Route |
| --- | --- |
| Home | `/` |
| Browse tasks / details | `/tasks`, `/tasks/[id]` |
| Browse freelancers / profile | `/freelancers`, `/freelancers/[id]` |
| Authentication | `/login`, `/register` |
| Client workspace | `/dashboard/client/*` |
| Freelancer workspace | `/dashboard/freelancer/*` |
| Admin workspace | `/dashboard/admin/*` |
| Stripe checkout / return | `/payment/checkout`, `/payment/success` |
| Profile editor | `/profile` |

## Test accounts

Run the seed command before using these accounts.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin1@taskhive.com` | `admin1@taskhive.com` |
| Freelancer | `freelanceruser3@gmail.com` | `freelanceruser3@gmail.com` |
| Client | `client@skillswap.dev` | `Client123` |

The admin is created only by the seed script; the registration UI never offers
the admin role.

## Local setup

Requirements: Node.js 20.9 or newer, a MongoDB database, and Stripe test keys.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and replace every placeholder.

3. Start the application:

   ```bash
   npm run dev
   ```

4. In a second terminal, seed indexes, accounts, profiles, and sample tasks:

   ```bash
   npm run seed
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The seed script is idempotent and can be run again safely. It calls Better
Auth through the running app so passwords are stored using Better Auth’s own
account format.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Canonical frontend URL |
| `BETTER_AUTH_URL` | Better Auth base URL |
| `BETTER_AUTH_SECRET` | Better Auth signing secret, at least 32 random characters |
| `JWT_SECRET` | Separate HMAC secret for the dashboard JWT |
| `MONGODB_URI` | Private MongoDB connection string |
| `MONGODB_DB` | Database name; defaults to `skillswap` |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe server-side test or live secret |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for the Stripe webhook endpoint |

Never commit `.env.local`. It is ignored by Git.

## Google and Stripe setup

Add these Google OAuth redirect URIs:

- Local: `http://localhost:3000/api/auth/callback/google`
- Production:
  `https://skillswap-rahatx.vercel.app/api/auth/callback/google`

Create a Stripe webhook for:

`https://skillswap-rahatx.vercel.app/api/payments/webhook`

Subscribe to:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`

For local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/payments/webhook
```

Use Stripe’s standard test card `4242 4242 4242 4242`, any future expiry,
and any CVC.

## Database collections

The core marketplace data is stored in:

- `users`
- `tasks`
- `proposals`
- `payments`
- `reviews`

Bonus workflows use `bookmarks` and `notifications` as supporting collections.

Better Auth also maintains `sessions`, `accounts`, and `verifications`.
Indexes enforce unique users, one proposal per freelancer/task, idempotent
payment transactions, and one client review per task.

## Quality commands

```bash
npm run typecheck
npm run lint
npm run build
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the production checklist and
[docs/REQUIREMENTS-CHECKLIST.md](docs/REQUIREMENTS-CHECKLIST.md) for feature
coverage.
