import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { FREE_SHIPPING_FROM_CENTS, SHIPPING_CENTS } from './pricing.js';
import { ordersRouter } from './routes/orders.js';
import { productsRouter } from './routes/products.js';

// Kept separate from server.js so tests can use the app without opening a port.
export const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Lets the frontend show an accurate total without copying the rules.
app.get('/api/shipping', (req, res) => {
  res.json({
    shippingCents: SHIPPING_CENTS,
    freeShippingFromCents: FREE_SHIPPING_FROM_CENTS,
  });
});

app.use('/api/products', productsRouter);
app.use('/api/orders', ordersRouter);

app.use(notFound);
app.use(errorHandler);
