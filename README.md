# T sign marketing website

Marketing site for **T sign**, a document e-signing app. It's built with Next.js 16, Payload CMS 3 (running inside the same app), PostgreSQL (Neon for dev, self-hosted on EC2 for production), Tailwind CSS v4 and Stripe Checkout. Visitors start a 7-day free trial or buy a plan, and Stripe webhooks record each customer and subscription in Payload.

The brand is written **T sign** (capital T, space, small s) everywhere it's shown: the website, emails, the CMS, Stripe and docs. Code identifiers use `tsign` (cookies, metadata, file names).

## Pages

| Path | What it is | Where the content lives |
| --- | --- | --- |
| `/` | Home: hero, product journey, industry showcase, pricing preview | Home page global (blocks) |
| `/electronic-signatures`, `/document-workflows`, `/tracking-reminders`, `/audit-trail` | Product pages | Product pages collection (blocks) |
| `/industries` | Industries hub | Code, plus the Industries collection |
| `/industries/{slug}` | 15 industry pages | Industries collection (blocks) |
| `/pricing` | Plans, trial terms, comparison, billing FAQ | Code, plus the Plans collection |
| `/start-free-trial` | Trial entry: plan cards with trial buttons only | Code, plus the Plans collection |
| `/sign-in` | Redirects to the T sign app (`APP_URL`) | Code |
| `/privacy`, `/terms` | Legal pages (placeholders, need legal review) | Pages collection |
| `/billing` | Customers sign in with an emailed code to see their subscriptions, card and invoices, update the card or cancel. Not indexed, never cached | Code, plus Stripe |
| `/contact` | Contact form (name, email, organisation, enquiry type, message), saved to Inbox → Contact submissions; alerts, recipients and wording in Inbox → Email templates | Code |
| `/admin` | Payload CMS | |

`/legal/privacy` and `/legal/terms` redirect permanently to `/privacy` and `/terms`.

Pages, product pages and industries each have a **Hide (draft)** switch in the sidebar: a hidden page shows "page not found" and is left out of the header, footer, link sections, listings and the sitemap.

## Environments

| Environment | Database | Used by |
| --- | --- | --- |
| Development | Neon, branch `development` | Local dev (`.env`) and the Vercel deployment, which is shared internally |
| Production | PostgreSQL 18 on the EC2 server itself, on its own port (e.g. 5433), reachable only from the server | Production on EC2 (planned) |

Local dev and Vercel share one database, so CMS edits made in either one appear in both. Payload's dev **schema push is off** (`push: false`). Schema changes go through committed migrations only (see [Changing the data model](#changing-the-data-model)). Each database records the migrations it has run, so a build applies only new ones. Never point `.env` at production.

The production database starts empty: `npm run migrate`, `npm run seed` and `npm run stripe:setup` fill it, run once on the server by the infra team during the first deployment (the hosting plan has the steps). On EC2, `DATABASE_URL` and `DATABASE_URL_UNPOOLED` are the same local address, since there's no connection pooler. The hosting plan covers installing it and the nightly backups to S3.

## Local setup

1. **Database.** In Neon, open the `development` branch and copy two connection strings:
   - the **pooled** one (host contains `-pooler`) into `DATABASE_URL`. The app uses this one.
   - the **direct** one into `DATABASE_URL_UNPOOLED`. `npm run migrate` and `migrate:create` use this one, because schema migrations shouldn't go through PgBouncer.
2. **Environment.** Copy `.env.example` to `.env`. Fill in the database URLs, `PAYLOAD_SECRET` (`openssl rand -hex 32`) and the Stripe key.
3. **Install and run:**
   ```bash
   npm install
   npm run migrate      # no-op unless there are new migrations
   npm run dev          # http://localhost:3000
   ```
4. Sign in at `/admin`. On a brand-new, empty database, create the first admin user there and run `npm run seed`, then `npm run stripe:setup` (see [Seeding](#seeding)).

### Seeding

The seed is a snapshot of a database's CMS content, committed in `seed/`:

```bash
npm run seed:export        # dev database → seed/snapshot.json and seed/media/ (read-only)
npm run seed               # seed/ → the database in DATABASE_URL
npm run seed -- prune      # …and delete documents that aren't in the snapshot
npm run stripe:setup       # then create the plans' prices in that Stripe account
```

The snapshot holds the home page, header, footer, SEO and email settings, pages, product pages, industries, email templates, currencies, plans, countries and uploaded media. Relationships are stored by slug, name or code, so it loads into a database with different IDs. Users, customers, checkout requests and contact submissions are never included, and neither are Stripe price IDs (the seed saves plans without touching Stripe; `stripe:setup` does that). Hide (draft) switches are copied as they are.

On a new, empty database run `npm run migrate` (it creates the tables, empty), then `npm run seed`, then `npm run stripe:setup`.

**It overwrites what's in the CMS.** Matching documents (by slug, name, code or country) are replaced with the snapshot, so edits made in the admin since the export are lost. Run `seed:export` after the content is final, commit `seed/`, and only seed a database nobody is editing.

## Content and page building

Product pages, industry pages and the home page are built from **blocks**. Editors add, reorder and edit them in the admin under *Content → Product pages / Industries* and *Site → Home page*.

| Block | Variants | Available on |
| --- | --- | --- |
| Hero | Split (with preview), Navy (with preview), Statement (text only), Showcase (with the intro film, home page) | All |
| Features | Bento (3 to 5 items), Alternating rows with previews, Compact list | All |
| Steps | Numbered row, Timeline | All |
| Documents | Grouped columns, Chips | All |
| Signing flow | One by one, All at once | All |
| Statement | Navy band, Light blue panel, Plain | All |
| Related pages | Industries (defaults to the next 6), Product pages | All |
| Note, FAQ, Call to action (Navy or Light) | | All |
| Product journey, Logos and badges, Testimonials, Industry showcase, Pricing preview | | Home page only |

- **Block configs** are in `src/blocks/index.ts`. Keep React out of this file, because `payload.config.ts` imports it.
- **Rendering:** the components are in `src/components/blocks/`, and `RenderBlocks.tsx` maps each block type to its component.
- **Calls to action:** the hero always shows *Start Free 7-Day Trial* and *See pricing*. The Call to action block always shows *Start Free 7-Day Trial* and *Sign In*.
- **FAQ blocks** also produce FAQ structured data for search engines.

### Product previews

The product UI previews (status board, signing order, certificate and so on) are React components in `src/components/previews/index.tsx`. Editors pick them by key from the list in `src/lib/preview-names.ts`. To add one:

1. Write the component in `previews/index.tsx`, using the shared `Frame` and helpers.
2. Add it to the `previews` map at the bottom of that file.
3. Add a `{ value, label }` entry to `previewOptions`. Never rename an existing key, because pages store it.
4. Run `npm run generate:types`, `npm run migrate:create -- add_preview_<name>` and `npm run migrate`. The picker is a database enum, so every new option needs a migration.

### Icons

CMS icon choices are keys in `src/lib/icon-names.ts`, mapped to lucide icons in `src/components/ui/Icon.tsx`. Add new keys at the end of the list and never rename existing ones. Adding a key also needs a migration.

## Plans and checkout

| Plan | Who it's for | Billing |
| --- | --- | --- |
| Individual | One person | Per account |
| Business | Teams and organisations | Per user. The team size, 2 to 500, is chosen at checkout |

Prices are monthly or yearly. Yearly is shown per month and billed as 12 × that amount. Both plans have a 7-day trial and no document limits. Plans are edited under *Billing → Plans*. *Priced per user* turns on the team-size field.

- **Pricing page and Start Free Trial:** each plan button opens `CheckoutDialog`. The plan decides the form: Individual collects personal details, and Business collects organisation details plus the team size. `/api/checkout` validates everything again on the server and rejects details that don't match the plan. It then saves a `checkout-requests` entry, creates the Stripe customer, and creates a subscription-mode Checkout Session. The quantity is the team size, and trials get `trial_period_days`. A payment method is always collected, so a trial converts automatically when it ends.
- **Email verification:** the form's email needs a 6-digit code first. `/api/verify-email` emails the code through the email relay and stores only an HMAC of it. Without the relay settings, the code is only printed to the server console, so **checkout can't be completed on a deployment without them**.
- **Webhook:** `/api/stripe/webhook` verifies the signature, re-fetches the subscription, and upserts `customers` by `stripeCustomerId`. That includes the plan, interval, status, trial end and number of seats. It also moves the `checkout-requests` entry to `completed`, `processing`, `failed` or `expired`.
- **After checkout:** `/checkout/success` shows the trial end date or a purchase confirmation. Its "Manage billing" opens the Stripe Customer Portal straight away for 24 hours (from the checkout cookie).
- **Billing page (`/billing`):** customers sign in with their billing email and a 6-digit code (`/api/billing/code`, `/api/billing/verify`; the "Billing sign-in code" email template, default wording until one is made). The answer is the same whether or not the email is a customer's, and only customers get a code. Sign-in lasts 30 minutes (a signed HttpOnly cookie holding only the email). The page reads Stripe live: each subscription for that email (customers matched by email in `customers` and in Stripe) with its plan, team size, price, status, next payment and card, and the last 12 paid or due invoices. Its buttons open the Customer Portal at one step for that subscription (`/api/billing/portal`, which checks the subscription belongs to the signed-in email): update card, billing details (name, address, phone, tax ID, and renewing a cancelled subscription), or cancel at the end of the period. Plans, team size and the email can't be changed there (`ensurePortal` in `src/lib/stripe-account.ts`). Above the subscriptions, **Your T sign account** shows whether the email's account is active, from Salesforce (`GET SALESFORCE_ACTIVE_USER_PATH?email=…`, default `/services/apexrest/user/checkActiveUser/`). Apex answers 200 `{"status": "success", "firstName", "lastName", "message"}` for an active user (the page shows their name) and 404 `{"status": "not_found", "message"}` when there's no active user, inactive or missing alike. No active account shows support details: a link to `/contact` and, when set, the contact email from SEO → Organisation. If Salesforce can't answer, the section says the status couldn't be checked; without Salesforce settings it's left out.

## Stripe (sandbox)

1. Use a [Stripe sandbox](https://docs.stripe.com/sandboxes). Create a **restricted key** (`rk_…`) for `STRIPE_SECRET_KEY` with these permissions:
   - Write: Checkout Sessions, Customers, Customer portal, Products, Prices and Webhook Endpoints. Checkout creates the customer (with any tax IDs); saving a plan in the CMS syncs its products and prices; `stripe:setup` also creates the webhook and the portal configuration.
   - Read: Subscriptions, Invoices and Payment Methods (the webhook and `/billing`). If the key can't preview the next invoice, `/billing` just leaves out "Next payment".
2. **Saving a plan in the CMS syncs its Stripe prices**: one product per plan, with a monthly and a yearly price in USD plus every other currency the plan has prices in, and the Price IDs are saved on the plan. Stripe prices can't be edited, so a changed amount creates new prices and archives the old ones; existing subscribers keep their current price. Changing a currency's tax setting re-syncs every plan, and deleting a currency removes its prices from every plan. `npm run stripe:setup` does the same for all plans at once (after switching Stripe accounts, or to repair prices).
   - The sandbox is shared by local dev and the Vercel dev site, so a price change made from one database archives the prices the other database points at. Re-save the plan there to pick up the new ones.
3. Locally, `npm run stripe:listen` forwards webhooks (needs the [Stripe CLI](https://docs.stripe.com/stripe-cli)). Put the `whsec_…` it prints into `STRIPE_WEBHOOK_SECRET`.
4. **`npm run stripe:setup` sets up a whole account** from the plans in the database: the plans' products and prices, the webhook endpoint for `SITE_URL/api/stripe/webhook` with every event the site handles (it prints the signing secret for `STRIPE_WEBHOOK_SECRET` once, when it creates it; skipped when `SITE_URL` isn't https), and the Customer Portal configuration "Manage billing" opens (invoices, card and contact details, cancel at period end, switching plans and team size; tagged `app: tsign-website`, see `src/lib/stripe-account.ts`). Safe to re-run. What it can't set is in the dashboard: business details and branding, statement descriptor, payment methods and customer emails.

Test cards: `4242 4242 4242 4242` succeeds. `4000 0000 0000 0341` attaches, but the charge fails.

**Tax:** Stripe Tax isn't enabled. Before charging customers in a country where you have tax obligations, register in Stripe Tax and add `automatic_tax: { enabled: true }` to the Checkout Session. Each price already has the right inclusive or exclusive tax behaviour.

## Countries and currencies

**USD is the base currency.** Every plan has USD prices, and every Stripe price is in USD with a separate amount for each other currency the plan has prices in. Every amount is set in the CMS; nothing is converted. There are no regions.

- **Countries** (*Billing → Countries*): the single source of truth. Each row is a country, its currency (picked from Currency settings, or added there with the picker's +) and an *Active* switch. An active country is listed in the checkout form, is billed in its currency, and its visitors see that currency on the site. Countries without an active row see USD and can't sign up. A country can only be listed once.
  - **Turning a country off** turns off its currency's prices on every plan (kept, but not shown, charged or sent to Stripe), unless another active country uses that currency. **Deleting a country** deletes those prices from every plan, unless another country uses the currency. The country form warns about both before you save or delete.
- **Currency settings** (*Billing → Currency settings*): how each currency looks and is taxed, named after the countries using it (e.g. *USD – US Dollar (Singapore, United States)*). A number format (e.g. `en-IN` shows ₹1,199), a *Prices include sales tax* switch (it sets the Stripe prices' tax behaviour) and an optional tax note. A currency in use by a country can't be deleted. USD can never be deleted, and it's always offered.
- **Prices** (*Plans*). Each plan has USD prices (*USD monthly billing*, *USD yearly billing (per month)*) and a row per other currency (*Prices in other currencies*; the dropdown only offers currencies your countries use). Each row's *Active* flag is set for you from the countries. Business is twice the Individual price in every currency.
- **Every active plan is priced in every active country's currency.** Saving an active plan without one of those prices is refused, and so is switching a country on before every active plan has its price, so pages never fall back to USD or mix currencies. To launch a new country: add it switched off (with its currency), add that currency's prices to every active plan, then switch the country on.
- **What's charged.** The checkout form's country decides the currency, not the currency the page shows. The form shows the amount in that currency before Stripe, and `/api/checkout` refuses if it no longer matches. Checkout charges exactly that amount (Adaptive Pricing is off).
- **Launch setup** (in the `seed/` snapshot): Australia (AUD, incl. GST), the United States (USD, excl. sales tax), India (INR, incl. GST), Canada (CAD, excl. GST/HST) and Singapore (SGD, incl. GST) are active, and both plans have AUD, INR, CAD and SGD prices besides USD. EUR is set up for later.
- **Payouts.** The Stripe account is Australian and pays out in AUD, so charges in other currencies are converted at payout unless a bank account in that currency is added.
- **How the currency is chosen** (`src/proxy.ts`):
  The proxy reads the offered currencies (with their active countries) from `/api/currency-map` and keeps them for a minute, so a change takes effect within a couple of minutes. If that fails it uses the launch currencies.
  There's no currency picker: visitors always see their region's currency, and the pricing page says which ("Showing prices in …").
  1. A geo header. Vercel sets `x-vercel-ip-country`. **On EC2 there is no geo header by default**: put CloudFront in front, or use nginx's GeoIP2 module to set `X-Country-Code`.
  2. The country in the browser's `Accept-Language` header.
  3. Otherwise USD.
- **Static per currency.** The proxy rewrites `/pricing` to `/{currency}/pricing` (e.g. `/aud/pricing`) behind the scenes, so every page is prerendered once per currency; a currency turned on later renders on its first visit. Responses send `Vary: Accept-Language`.
- **Testing another country:** run `curl -H "x-vercel-ip-country: IN" localhost:3000/pricing`, or use a VPN.

A single global USD-only site (from the launch sitemap) is on hold.

## Salesforce

After a **successful checkout** (completed and paid, a trial with nothing to pay yet, or a delayed payment that later succeeds), the Stripe webhook forwards the Stripe event to the Apex endpoint `[instance_url]/services/apexrest/stripe/v2/` (`src/lib/salesforce.ts`). The event is as Stripe sent it, except that `data.object.metadata` also holds the plan and subscription after the customer's form details (`src/lib/salesforce-metadata.ts`). All values are strings, `''` when unknown; amounts are in normal units in the checkout currency and dates are ISO:

- Plan: `planName`, `planTrialDays`, `planPerUser`, `billingInterval`, `stripePriceId`, `currency`, `unitPrice`, `quantity`, `totalPrice`, `taxBehavior`.
- Subscription: `stripeCustomerId`, `subscriptionId`, `subscriptionStatus`, `subscriptionStartDate`, `trialStart`, `trialEnd`, `currentPeriodStart`, `currentPeriodEnd`, `cancelAtPeriodEnd`, `cancelAt`, `canceledAt`, `endedAt`, `cancellationReason`, `cancellationFeedback`, `cancellationComment`.
- First invoice: `invoiceId`, `invoiceNumber`, `invoiceStatus`, `invoiceAmountPaid`, `invoiceUrl`.

It runs after the website has recorded the checkout; if Salesforce fails, the webhook returns an error and Stripe redelivers the event (the website's own steps are safe to repeat).

**After checkout**, two more events go to `SALESFORCE_STATUS_PATH` (default `/services/apexrest/user/updateCancelSubscription/`, Apex `TSignUpdateCancelSubscriptionAPI`), each as a small JSON object (`src/lib/salesforce-metadata.ts`), not the Stripe event:
- **Payment (POST),** on `invoice.paid` for renewals and the first charge after a trial (`billing_reason = subscription_cycle`; the first invoice is the checkout, and mid-period top-ups are skipped): `email`, `invoiceUrl`, `invoiceId`, `invoiceNumber`, `stripePriceId`, `subscriptionId`, `status` (the subscription's status now), `invoiceAmountPaid` (decimal text, e.g. `"24.00"`), `currency`, `currentPeriodStart`, `currentPeriodEnd` (ISO; the invoice line's period).
- **Subscription change (PATCH),** on `customer.subscription.updated/deleted/paused/resumed` from anywhere (the portal, the Stripe dashboard, the API): `email`, `user_email`, `subscriptionId`, `customer`, `status`, `previous_status`, `cancel_at_period_end` (true whenever a cancellation is scheduled), `canceled_at`, `cancel_at`, `ended_at`, `start_date`, `current_period_start`, `current_period_end`, `trial_start`, `trial_end`, `renewed_at` (when it's active again after `past_due`, `unpaid`, `incomplete` or `paused`), `pause_collection`, `cancellation_reason`, `cancellation_feedback`, `cancellation_comment`, `stripePriceId`, `quantity`, `interval`, `currency`, `event_type`, `event_id`. Dates are Unix seconds. Sent only when the status, cancellation, trial end, pause, plan or team size differs from what Salesforce last got (renewal periods are the payment's job); a trial that just became paid isn't sent, since the payment covers it.

Salesforce doesn't check for duplicates, so the site does: every message claims a unique key in **Billing → Salesforce log** before it's sent (`src/lib/salesforce-events.ts`), with what was sent, Salesforce's reply and any error. A failed send is retried by Stripe (about 3 days); payments and changes wait until the subscription's first buy has reached Salesforce.

Authentication is the OAuth 2.0 **JWT bearer flow**: the server signs a JWT (RS256, expiring in 3 minutes, computed on each request) with `SALESFORCE_PRIVATE_KEY`, exchanges it at `SALESFORCE_LOGIN_URL/services/oauth2/token` for an access token, and caches the token for an hour (a 401 fetches a new one). Salesforce setup:

1. Generate a key pair: `openssl req -x509 -newkey rsa:2048 -nodes -keyout server.key -out server.crt -days 730 -subj "/CN=tsign-website"`. Keep `server.key` out of git; it only goes into the server's environment.
2. In Salesforce, *Setup → App Manager → New External Client App*: enable OAuth, use digital signatures with `server.crt`, scopes `api` and `refresh_token, offline_access`, and enable the JWT Bearer Flow.
3. *Policies*: Permitted Users = *Admin approved users are pre-authorized*, and add the integration user's profile or permission set.
4. Set `SALESFORCE_CONSUMER_KEY` (from *Settings*), `SALESFORCE_USERNAME` (that user's exact username), `SALESFORCE_PRIVATE_KEY` and `SALESFORCE_LOGIN_URL` (`https://test.salesforce.com` for a sandbox, `https://login.salesforce.com` for production).

Without these variables, checkouts work as before and the webhook logs that Salesforce isn't configured.

## Deploying

### Vercel (dev, internal)

The GitHub repository [RameshAnnabhimoju/tsign-website](https://github.com/RameshAnnabhimoju/tsign-website) deploys to Vercel on every push to `main`, against the `development` database.

**Billing emails** to customers come from the Stripe webhook: trial started, purchase confirmed, trial ended (first charge), renewal and other payments (each with the invoice link, and an explanation when an invoice is for zero), plus cancellation scheduled or undone, subscription ended, and paused or resumed. Their wording is in Inbox → Email templates, and Inbox → Billing emails logs each one (sent once). Turn off Stripe's own receipts (Stripe → Settings → Customer emails → *Successful payments*) so customers don't get two; keep Stripe's failed-payment emails on, since the site doesn't send those.

**Environment variables:**
- **Database:** `DATABASE_URL` and `DATABASE_URL_UNPOOLED` (the `development` branch).
- **App:** `PAYLOAD_SECRET`, `SITE_URL` (the Vercel address) and `APP_URL`.
- **Stripe:** `STRIPE_SECRET_KEY` (sandbox) and `STRIPE_WEBHOOK_SECRET`.
- **Email:** `EMAIL_RELAY_URL`, `EMAIL_RELAY_API_KEY` and `EMAIL_RELAY_FROM` (the TesseractApps email relay; the sender must be registered and verified with it, `npm run email:status -- <email>` reports whether it is, and `npm run email:register` registers one). Without them, emails are only printed to the server console.
- **Analytics:** `NEXT_PUBLIC_GA_ID` (optional, `G-…`) loads Google Analytics 4 on the public site, not the CMS (`src/components/Analytics.tsx`). Visitors from the EU, EEA and UK, or whose country can't be told, see a cookie banner at the bottom of the page and GA loads only after they accept; everyone else gets GA straight away. "Cookie settings" in the footer lets anyone change their choice (the `tsign_consent` cookie, 12 months). It's read at build time, so redeploy after changing it. Leave it unset to load nothing.

Don't set `PAYLOAD_DB_DIRECT`.

**Webhook logs** in Vercel → Logs are split by direction: `[STRIPE → WEBSITE]` (what Stripe sent, with the body), `[WEBSITE]` (what the site did with it), `[WEBSITE → SALESFORCE]` (each request to Salesforce, with the JSON sent), `[SALESFORCE → WEBSITE]` (each reply), `[WEBSITE → EMAIL]` (customer emails). Search by the event id (`evt_…`) to follow one delivery. Set `STRIPE_WEBHOOK_LOG_BODY=false` to leave customer details out.

**Stripe webhook:** in Stripe, add an endpoint at `https://<vercel-address>/api/stripe/webhook` for these events:
- `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`
- `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `customer.subscription.paused`, `customer.subscription.resumed`
- `invoice.paid`, `invoice.payment_failed`

**Media:** uploads go to local disk (`./assets`), which Vercel doesn't keep. Admin uploads don't persist there.

### EC2 (production, planned)

Requirements: Node 20.18+, PostgreSQL 18 on the same server, Apache (or nginx), pm2 or systemd, and a domain with HTTPS. The full plan for the infra team (CloudFront, Apache, PostgreSQL, S3, settings and releases) is the "T sign website hosting plan" doc.

```bash
export NODE_ENV=production
npm ci --include=dev       # TypeScript and Tailwind are devDependencies
npm run migrate            # applies any new migrations
npm run build              # pages are prerendered from the database
pm2 start npm --name tsign -- start
```

- Set `SITE_URL=https://your-domain` before building.
- Proxy nginx to `localhost:3000`, and set `client_max_body_size` high enough for uploads.
- Add the Stripe webhook as above, using **live** keys and a live webhook secret.
- Keep secrets in AWS Secrets Manager or SSM Parameter Store, not in committed files.
- Back up the database nightly (`pg_dump`, kept in S3), and `./assets` until uploads move to S3.
- Before going live:
  - replace the placeholder logos, testimonials and security badges on the home page,
  - get Terms and Privacy reviewed (the items in [brackets] are open decisions),
  - set up Stripe Tax registrations,
  - switch Stripe to live mode.

## Changing the data model

After changing a collection, global, block, icon key or preview key:

```bash
npm run generate:types                 # refresh src/payload-types.ts
npm run migrate:create -- <name>       # writes src/migrations/<timestamp>_<name>.ts
npm run migrate                        # applies it to the development database
```

Commit the migration files. Vercel and EC2 builds apply committed migrations automatically (`prodMigrations` in `payload.config.ts`).

The first migration, `20261101_085720_initial`, creates the whole schema on an empty database; it replaced the 32 step-by-step migrations before it (kept outside git in `migrations-backup.tar.gz`). The dev database has it recorded as applied, so it never runs there.

If `migrate:create` stops to ask whether a new table or enum is a rename, split the change into two steps: add the new fields first, create a migration, then remove the old ones and create another.

## Scripts

| Script | What it does |
| --- | --- |
| `dev` / `build` / `start` | Next.js dev server, production build and production server |
| `seed` | Loads the `seed/` snapshot (`-- prune` also deletes what isn't in it). Overwrites CMS edits, see [Seeding](#seeding) |
| `seed:export` | Writes the database's current content to `seed/` |
| `stripe:setup` | Creates Stripe products and prices and saves their IDs on the plans |
| `stripe:listen` | Forwards Stripe webhooks to localhost (needs the Stripe CLI) |
| `email:status -- <email>` | Whether an email is registered and confirmed as a sender with the email relay (read-only) |
| `email:register -- <email> "<organisation>" "<display name>"` | Registers a sender with the email relay, which emails it a confirmation link; resends the link if it's registered but unconfirmed |
| `migrate` / `migrate:create` | Applies or creates Payload migrations, using the direct connection |
| `generate:types` | Regenerates the Payload TypeScript types |
| `lint` / `typecheck` | ESLint and `tsc --noEmit` |
| `test:int` / `test:e2e` | Vitest integration tests (need a database) and Playwright end-to-end tests (need the app running) |
