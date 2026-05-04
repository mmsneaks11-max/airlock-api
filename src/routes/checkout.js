import { Hono } from 'hono';
import Stripe from 'stripe';

const router = new Hono();

// Map tier names to Stripe Price IDs (set via env vars)
const PRICE_IDS = {
  starter: process.env.STRIPE_PRICE_STARTER,
  pro:     process.env.STRIPE_PRICE_PRO,
  scale:   process.env.STRIPE_PRICE_SCALE,
};

const tierNames = {
  starter: 'Starter — $29/mo',
  pro:     'Pro — $99/mo',
  scale:   'Scale — $299/mo',
};

const FRONTEND_URL = process.env.FRONTEND_URL || 'https://airlock.codes';

// GET /api/checkout?tier=starter|pro|scale
router.get('/checkout', async (c) => {
  const tier = c.req.query('tier')?.toLowerCase();

  if (!tier || !PRICE_IDS[tier]) {
    return c.json({ error: 'Invalid tier. Use ?tier=starter|pro|scale' }, 400);
  }

  const priceId = PRICE_IDS[tier];

  if (!priceId || priceId === 'not_set') {
    return c.json({ error: `Price ID not configured for ${tier}. Set STRIPE_PRICE_${tier.toUpperCase()} in env.` }, 500);
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_URL}/#pricing`,
      metadata: {
        tier,
      },
      subscription_data: {
        metadata: {
          tier,
          product_name: tierNames[tier],
        },
      },
    });

    console.log(`[checkout] Created session ${session.id} for tier=${tier}`);
    return c.redirect(session.url, 302);
  } catch (err) {
    console.error('[checkout] Stripe error:', err.message);
    return c.json({ error: err.message }, 500);
  }
});

export { router as checkoutRoute };