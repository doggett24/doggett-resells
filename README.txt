DOGGETT RESELLS — Cloudflare Store Starter

Included:
- Responsive storefront and price-list gallery
- Product catalog/search
- Cart stored in browser localStorage
- Admin product manager (requires ADMIN_TOKEN on deployed Worker; demo mode stores changes locally in the browser)
- Cloudflare Worker API and D1 schema
- Stripe Checkout API integration scaffold

IMPORTANT: Live payments, persistent inventory/orders, and secure admin are not active until deployed and configured.

DEPLOY STEPS:
1. Install Node.js and Wrangler: npm install -g wrangler
2. Log into Cloudflare: wrangler login
3. Create D1 database: wrangler d1 create doggett-resells-db
4. Copy the database_id returned by the command into wrangler.toml.
5. Initialize schema: wrangler d1 execute doggett-resells-db --file=schema.sql
6. Set admin secret: wrangler secret put ADMIN_TOKEN
7. Set Stripe secret key: wrangler secret put STRIPE_SECRET (use Stripe test key first; never paste secrets into code)
8. Deploy: wrangler deploy

Stripe payments require a Stripe account and configured keys. Use test-mode keys and test cards before switching to live mode.
Admin management requires the secret token; in the browser's ADMIN prompt, enter the same ADMIN_TOKEN. Local demo mode is browser-only and is not secure or shared between devices.

The worker currently supports product listing, admin product add/delete, and Stripe Checkout Session creation. Order persistence/webhook confirmation and inventory decrement are the next backend steps before production launch.
