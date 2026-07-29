# Production deployment

## Vercel

1. Import this repository into the Vercel project that owns
   `taskhive-eight-phi.vercel.app`.
2. Use the default Next.js framework preset.
3. Add all variables from `.env.example` in Vercel Project Settings.
4. Set both `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to
   `https://taskhive-eight-phi.vercel.app`.
5. Use different random values for `BETTER_AUTH_SECRET` and `JWT_SECRET`.
6. Deploy the production branch.
7. While the production app is running, run `npm run seed` once with
   `SEED_APP_URL=https://taskhive-eight-phi.vercel.app`.

The application uses same-origin Next.js route handlers, so there is no
cross-origin API server to configure.

## External service checklist

### MongoDB Atlas

- Allow Vercel connections using the project’s approved Atlas network policy.
- Create a least-privilege database user.
- Include `retryWrites=true&w=majority` in the production connection string.
- Never place the connection string in a `NEXT_PUBLIC_*` variable.

### Google OAuth

- Add the production site under Authorized JavaScript origins.
- Add
  `https://taskhive-eight-phi.vercel.app/api/auth/callback/google`
  under Authorized redirect URIs.
- Confirm the OAuth consent screen is published for the intended testers.

### Stripe

- Add the production webhook endpoint:
  `https://taskhive-eight-phi.vercel.app/api/payments/webhook`.
- Subscribe to `checkout.session.completed` and
  `checkout.session.async_payment_succeeded`.
- Save the endpoint’s signing secret as `STRIPE_WEBHOOK_SECRET`.
- Keep Stripe test keys for assignment testing unless live payments are
  explicitly required.

## Release verification

Run these before each deployment:

```bash
npm ci
npm run typecheck
npm run lint
npm run build
```

After deployment, verify:

1. Home, task list, task details, freelancer list, and 404 pages load directly.
2. Register one email client and one email freelancer.
3. Google login creates a client.
4. Refresh every role’s dashboard and confirm the session remains active.
5. Confirm a client cannot open freelancer or admin dashboard routes.
6. Submit one proposal, pay with a Stripe test card, and refresh the success
   page to confirm idempotency.
7. Submit a deliverable and confirm earnings/review data.
8. Block a test account as admin and confirm that login and APIs are denied.
