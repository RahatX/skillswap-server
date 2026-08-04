# Assignment coverage

## Foundation

- [x] Responsive public layout and role dashboards
- [x] Original design system, consistent cards, buttons, typography, and states
- [x] Secret values kept in environment variables
- [x] MongoDB native collections and indexes
- [x] Custom 404, route error boundary, loading and empty states
- [x] README, setup, deployment, and test-account documentation

## Authentication and authorization

- [x] Better Auth credentials
- [x] Google OAuth with automatic client role
- [x] Manual client/freelancer role selection
- [x] Password policy validation
- [x] Signed JWT in an HTTPOnly, secure production cookie
- [x] Next.js proxy protection below `/dashboard/*`
- [x] Backend `401`/`403` enforcement with fresh database role/block checks
- [x] Persistent refresh-safe Better Auth sessions
- [x] Admin unavailable through public registration

## Marketplace

- [x] Dynamic latest tasks and top freelancers
- [x] Dynamic platform statistics and review data
- [x] Five required categories
- [x] Combined title search and category filter
- [x] Backend pagination with a maximum limit of nine
- [x] Previous, numbered, and next pagination controls
- [x] Public task and freelancer details

## Client

- [x] Dashboard statistics
- [x] Publish, edit, list, and conditionally delete tasks
- [x] Proposal review and rejection
- [x] Stripe Checkout on acceptance
- [x] One accepted proposal per paid task
- [x] Completed-task freelancer reviews

## Freelancer

- [x] Dashboard statistics
- [x] One proposal per task
- [x] Account-filtered proposal table using `freelancerEmail=mine`
- [x] Active and completed project tracking
- [x] Deliverable URL modal and completion update
- [x] Completed-work earnings table
- [x] Public profile editor with skills, bio, image, and hourly rate

## Admin

- [x] Platform overview statistics
- [x] User list, block/unblock, and verification
- [x] Global task moderation
- [x] Stripe transaction history

## Payment integrity

- [x] Stripe-hosted card entry
- [x] Server-created Checkout Session
- [x] Authenticated `/confirm-session` verification
- [x] Signed webhook verification
- [x] Idempotent transaction handling
- [x] Success page with task, freelancer, amount, and dashboard action

## Bonus features

- [x] Persistent light/dark theme
- [x] Freelancer verification badge
- [x] Client-to-freelancer rating and review system
- [x] Freelancer-to-client rating and review system
- [x] Private task bookmarks and saved-jobs dashboard
- [x] Near-real-time activity notifications with unread state
