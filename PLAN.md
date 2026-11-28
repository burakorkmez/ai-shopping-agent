# AI Shopping Agent — v1 Spec (interview output)

## Context
Greenfield SaaS (empty repo). Each user gets an AI agent that drives a real cloud browser on **Target.com**: it searches, recommends, compares, and adds products to the cart. The user watches a live browser view next to the chat and can take control of it. Purchases are never made by the agent. Goal: a production launch in about 4–6 weeks on a lean budget.

## Product & scope
- **Users:** consumers who want an agent to do the comparison shopping legwork.
- **Main job:** turn "find X under $Y" into product cards (image, title, price, rating, link) with a clear recommendation, then handle follow-ups ("compare 1 and 3", "add the Sony to my cart").
- **v1 in scope:** landing and pricing pages, auth, chat with live browser, conversation history, product cards and comparisons, add/remove/change-quantity in the cart, takeover, Free/Pro billing, settings.
- **Out of scope for v1:** multiple retailers, agent entering checkout, parallel agents, wishlists or price alerts, admin UI, custom emails, teams/orgs.

## Core flows
1. **Visitor:** sees the landing page (hero with demo video or GIF, features, pricing, FAQ), then signs up with Google or an email code via Clerk, then lands on `/chat`.
2. **New conversation:** the user sends a prompt. A run starts: the browser wakes and the activity feed streams steps ("Searching Target…", "Reading 12 results…"). Product cards render in the chat and the live view shows the agent working.
3. **Follow-up:** the agent resolves references against the `products` table and reuses the live session.
4. **Takeover:** the user clicks "Take control" and the agent pauses at its next step. The live view becomes interactive. The user clicks "Hand back" and the agent resumes. The agent can also ask for a takeover (login, CAPTCHA) through a `requestHumanHelp` tool.
5. **Cart → checkout:** the agent shows a cart summary. "Go to checkout" opens Target checkout in the live view under the user's control. The agent has no checkout tool at all.
6. **Returning user:** the sidebar lists conversations, and the Target cart and optional login persist through a per-user Browserbase Context.
7. **Limit reached:** the composer is disabled and an upgrade CTA opens Stripe Checkout.

## Pages & routing (Next.js App Router)
- **Public:** `/`, `/pricing`, `/sign-in`, `/sign-up`, `/terms`, `/privacy`
- **Authenticated** (Clerk middleware): `/chat` (new conversation), `/chat/[conversationId]`, `/settings` (account, plan and usage meter, Stripe portal link, "Reset Target session", delete account)
- No admin pages. Use the Convex, Stripe, Sentry and Clerk dashboards instead.

## UI
- shadcn/ui + Tailwind. Dark-first with a light toggle, Geist font, one accent color, Linear/Vercel-style restraint.
- **Desktop (lg and up):** resizable split, chat on the left and live browser on the right. **Below lg:** Chat/Browser tabs, plus an "agent is browsing" status pill on the chat tab.
- States to design for: browser asleep ("wakes on next message"), agent running, paused for user, user in control, run failed (with retry), quota reached, empty conversation list, first-run prompt suggestions.

## Architecture
- **Next.js on Vercel:** UI only, plus the Stripe Checkout/Portal redirect. Business logic lives in Convex.
- **Convex:** database, queries/mutations, the real-time UI feed, HTTP actions for the Stripe and Clerk webhooks, and the scheduler.
- **Agent loop:** a Convex `"use node"` action per run segment.
  - Orchestrator: OpenAI Responses API with our tools: `search`, `extractProducts` (typed schema), `openProduct`, `addToCart`, `updateCart`, `viewCart`, `requestHumanHelp`. Each tool is implemented with Stagehand v4 act/extract/observe.
  - Hard caps per run: about 25 steps and about 4 minutes. That stays well under Convex's roughly 10-minute action limit.
  - Every step writes `runSteps` and `products` rows, so the UI updates live through Convex subscriptions with no SSE code.
  - **Pause/resume:** the action checks `run.pauseRequested` between steps. If it's set, the action saves state and exits with status `paused_for_user`. "Hand back" schedules a new segment that continues the same run, and the quota is counted once per run.
- **Models:** GPT-5.6 Sol for the orchestrator and Stagehand, with our own OpenAI key. Stagehand validates model IDs, so we pin its SDK version.
- **Browser sessions:**
  - At most one live Browserbase session per user, opened when a run starts.
  - After a run ends or the user stops controlling the browser, a scheduled `releaseIfIdle` job closes the session after 5 idle minutes. The Browserbase session timeout is the backstop.
  - A client heartbeat keeps the session alive while the user is in control.
  - One Browserbase Context per user, created automatically on first run with `persist: true`. It holds the cart, and login cookies only if the user logs in during a takeover.
  - **Live view:** a Browserbase debugger URL in an iframe, returned only by an authorized Convex query. While the agent drives, a transparent overlay blocks input.

## Data model (Convex)
- `users`: clerkId (indexed, unique), email, plan (`free|pro`), stripeCustomerId, stripeSubscriptionId, subscriptionStatus, currentPeriodStart/End, browserbaseContextId?
- `conversations`: userId, title (generated from the first message), lastMessageAt. Index: by_user_lastMessageAt.
- `messages`: conversationId, role (`user|assistant`), text, productIds[], runId?
- `runs`: conversationId, userId, status (`running|paused_for_user|completed|failed|cancelled`), countsTowardQuota (bool), pauseRequested, stepCount, tokensIn/Out, browserSeconds, error?, startedAt/endedAt. Index: by_user_startedAt.
- `runSteps`: runId, kind, label, createdAt (the activity feed)
- `products`: conversationId, runId, retailer, retailerProductId, title, price, currency, imageUrl, url, rating?, reviewCount?, capturedAt. Shown as "price as of <time>".
- `browserSessions`: userId (unique), conversationId, browserbaseSessionId, controller (`agent|user`), lastActiveAt, status
- **Ownership:** every query and mutation checks `ctx.auth`, resolves it to a user, and checks that the user owns the conversation or run.
- **Deletion:**
  - Deleting a conversation removes its messages, runs, steps and products.
  - Deleting the account (Clerk `user.deleted` webhook) cancels the Stripe subscription, deletes the Browserbase Context, and removes all of the user's rows.

## Auth
- Clerk: Google plus email one-time code, bot protection, and disposable-email blocking.
- Convex is integrated through `ConvexProviderWithClerk`. The user row is upserted on the first authenticated mutation (`ensureUser`).
- The Clerk webhook is used only for `user.deleted`.

## Billing & usage
- **Plans:** Free and Pro, through Stripe Checkout and the Customer Portal (monthly and yearly). Stripe is the source of truth. A Stripe webhook (Convex HTTP action, signature-verified, idempotent on event ID) updates `users`.
- **Unit:** agent runs.
  - A run counts once it completes, or when the user cancels it after browsing started.
  - It's refunded automatically if it fails from an internal or third-party error before any useful result.
  - Chat-only turns (no browser) are free but rate-limited.
- **Quota check:** count the user's counted runs since the start of the period, using an index, when a run starts. The free period resets monthly from signup; the Pro period follows Stripe's current period.

## Security & abuse
- All secrets (OpenAI, Browserbase, Stripe, Clerk webhook secret) live only in Convex env vars and never reach the client. Next.js holds only the publishable keys.
- Live-view URLs are treated as credentials: they're never logged and only returned to the owner.
- Agent tools are restricted to target.com (a domain allowlist on navigation). There's no checkout or payment tool. Page text is treated as untrusted: a system prompt guard against prompt injection, and tool results are passed as data.
- Rate limits: one active run per user, a cap on runs per hour, and a cap on chat-only messages per minute.

## Observability
- Sentry in Next.js (client and server), with source maps uploaded from Vercel builds.
- Convex actions: errors captured with the Sentry SDK in agent actions, tagged with runId/userId (no PII beyond the ID).
- Every run records tokens, browser-seconds and outcome in `runs`. That data is our cost and success dashboard (queried from the Convex dashboard).
- Vercel Analytics on the landing and pricing pages.

## SEO
Metadata and an Open Graph image for `/` and `/pricing`. `sitemap.ts` and `robots.ts`, disallowing `/chat` and `/settings`.

## Environments & deploy
- Vercel plus Convex. Each developer has a Convex dev deployment, Vercel previews use Convex preview deployments, and there's one prod deployment.
- Clerk and Stripe run in test mode everywhere except prod.
- GitHub Actions runs typecheck, lint and tests, and Vercel deploys.

## Testing / "done" for v1
- `convex-test` + Vitest covering: quota counting and refunds, Stripe webhook idempotency and plan changes, ownership checks, and the deletion cascade.
- One Playwright smoke test: landing page, sign-in, start a conversation, see the run start.
- An agent eval script: about 15 canned shopping prompts run against live Target. It records success rate, steps, cost and duration per run. Launch bar: at least 80% success, with p50 cost per run within the margin budget.
- Done = all flows above work in prod with real Stripe, Sentry receives errors, and the eval meets the bar.

## ASSUMPTIONS
- Free: 10 runs/month. Pro: $19/month or $190/year for 200 runs/month. To be tuned after measuring real cost per run.
- Run caps: 25 steps or 4 minutes. Idle release after 5 minutes.
- US-only, USD, English. Stripe Tax is off at launch (revisit before scaling).
- No refunds beyond what the Stripe portal allows. Cancelling keeps Pro until the end of the period.
- No transactional email beyond what Clerk and Stripe send.
- Conversations are kept until the user deletes them. Product price data is a snapshot, not live.
- Pages that are public on a Browserbase plan with stealth/proxy support (needed for Target) are within the lean budget.
- No admin UI. Support is handled through the dashboards.

## OPEN RISKS
1. **GPT-5.6 Sol price is unconfirmed:** third-party sources say $8/$30, or $4/$20 as a promo ending Nov 30. GPT-6.1 Sol is officially $2/$10, so the older model may cost more. Check the official OpenAI pricing before building. If 6.1 is cheaper, use it for the orchestrator, since that loop calls OpenAI directly and isn't limited by Stagehand's model list.
2. **Stagehand v4 in the Convex Node runtime:** bundle size, websocket/CDP support, and action limits are unverified. This is a day-1 spike; the fallback is a Trigger.dev worker.
3. **Target bot detection and terms of service:** automated access may be challenged or forbidden. This needs Browserbase stealth/proxies and a ToS review. A single retailer is a single point of failure.
4. **Brittle extraction:** Target layout changes break `extractProducts`. Mitigation: the eval script, Sentry alerts on extract failures, and Stagehand caching.
5. **Behavior of Browserbase Contexts:** whether persisting works for one session at a time, how long the cart cookies live, and whether a read-only live view is supported natively (otherwise we rely on the overlay). Verify against the current docs.
6. **Cost per run is unknown until measured:** the pricing numbers may change. Track it from the first run.
7. **Prompt injection from product pages:** mitigated by the domain allowlist, having no purchase tools, and treating tool output as data. It can't be fully eliminated.
8. **Pause/resume across action segments:** the agent state has to be serialized correctly between segments. Test it explicitly.
