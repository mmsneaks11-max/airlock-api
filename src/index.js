import 'dotenv/config';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { checkoutRoute } from './routes/checkout.js';
import { webhookRoute } from './routes/webhook.js';
import { cors } from 'hono/cors';

const app = new Hono();

// Allow requests from the deployed site
app.use('*', cors({
  origin: ['https://airlock.codes', 'http://localhost:3001'],
  credentials: true,
}));

// Routes
app.route('/api', checkoutRoute);
app.route('/api', webhookRoute);

// Health check
app.get('/health', (c) => c.json({ status: 'ok', service: 'airlock-api' }));

console.log('🚀 AirLock API starting...');

const port = parseInt(process.env.PORT || '3000', 10);
serve({
  fetch: app.fetch,
  port,
});

console.log(`Listening on port ${port}`);