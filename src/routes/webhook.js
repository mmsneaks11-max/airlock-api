import { Hono } from 'hono';
import Stripe from 'stripe';

const router = new Hono();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

// POST /api/webhook — receives Stripe events
router.post('/webhook', async (c) => {
  const sig = c.req.header('stripe-signature');
  const rawBody = await c.req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, endpointSecret);
  } catch (err) {
    console.error('[webhook] Signature verification failed:', err.message);
    return c.json({ error: `Webhook Error: ${err.message}` }, 400);
  }

  console.log(`[webhook] Received: ${event.type} — ${event.id}`);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      console.log(`[checkout.completed] session=${session.id} customer=${session.customer} tier=${session.metadata?.tier}`);
      // TODO: provision access, send welcome email, etc.
      break;
    }
    case 'customer.subscription.updated': {
      const sub = event.data.object;
      console.log(`[subscription.updated] id=${sub.id} status=${sub.status} tier=${sub.metadata?.tier}`);
      break;
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      console.log(`[subscription.deleted] id=${sub.id}`);
      // TODO: revoke access, send cancellation email, etc.
      break;
    }
    case 'invoice.payment_failed': {
      const inv = event.data.object;
      console.log(`[invoice.payment_failed] customer=${inv.customer} attempt_count=${inv.attempt_count}`);
      // TODO: notify customer, pause access, etc.
      break;
    }
    default:
      console.log(`[webhook] Unhandled event type: ${event.type}`);
  }

  return c.json({ received: true });
});

export { router as webhookRoute };