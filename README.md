# AirLock API

Lightweight API for AirLock.codes — handles Stripe Checkout and webhooks.

## Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/checkout?tier=starter\|pro\|scale` | Creates Stripe Checkout Session, redirects to Stripe |
| POST | `/api/webhook` | Receives Stripe subscription events |
| GET | `/health` | Health check |

## Setup

1. Copy `.env.example` to `.env` and fill in your Stripe keys + price IDs
2. Run locally: `npm run dev`
3. Deploy to Railway: `railway up`

## Environment Variables

```
STRIPE_SECRET_KEY=sk_live_...        # Stripe secret key (live)
STRIPE_PRICE_STARTER=price_...       # Starter ($29/mo) Price ID
STRIPE_PRICE_PRO=price_...           # Pro ($99/mo) Price ID
STRIPE_PRICE_SCALE=price_...         # Scale ($299/mo) Price ID
STRIPE_WEBHOOK_SECRET=whsec_...      # Stripe webhook signing secret
FRONTEND_URL=https://airlock.codes   # For redirect targets
PORT=3000
```

## Stripe Setup

1. Create 3 products in [Stripe Dashboard](https://dashboard.stripe.com/products):
   - **Starter** — $29/mo (recurring, monthly)
   - **Pro** — $99/mo (recurring, monthly)
   - **Scale** — $299/mo (recurring, monthly)
2. Copy each Price ID (`price_...`) into the env vars
3. Add webhook endpoint: `https://your-api-url.up.railway.app/api/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

## Update Airlock.codes

Once the API is deployed, update the pricing buttons in `/app/page.tsx`:
- Replace `#pricing` links with `https://your-api-url.up.railway.app/api/checkout?tier=starter`
- Add `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...` to the Cloudflare Pages env (for Stripe.js, if added later)