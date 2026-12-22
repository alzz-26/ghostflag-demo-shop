import express from 'express';
import { findCustomer } from './data/customers.js';
import { products } from './data/products.js';
import { badRequest, HttpError } from './lib/errors.js';
import { placeOrder } from './services/checkout.js';
import { createStock } from './services/inventory.js';
import { recommendFor } from './services/recommendations.js';
import { searchProducts } from './services/search.js';
import { quoteShipping } from './services/shipping.js';
import { resolveTheme } from './services/theme.js';

function handleError(error, _req, res, next) {
  if (res.headersSent) {
    next(error);
    return;
  }
  // body-parser errors carry a 4xx status and describe the client's own input.
  const status = error.status ?? 500;
  if (error instanceof HttpError || status < 500) {
    res.status(status).json({ error: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
}

export function createApp({ stock = createStock(), now = () => new Date() } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/products', (_req, res) => {
    res.json(products);
  });

  app.get('/products/:id/recommendations', (req, res) => {
    res.json(recommendFor(req.params.id));
  });

  app.get('/search', (req, res) => {
    const { q } = req.query;
    if (typeof q !== 'string' || q.trim() === '') {
      throw badRequest('q must be a non-empty string');
    }
    res.json(searchProducts(q));
  });

  app.get('/customers/:id/theme', (req, res) => {
    const customer = findCustomer(req.params.id);
    res.json(resolveTheme(customer.theme, now().getHours()));
  });

  app.post('/shipping/quotes', (req, res) => {
    const { country, weightGrams, express: isExpress = false } = req.body ?? {};
    if (!Number.isInteger(weightGrams) || weightGrams < 0) {
      throw badRequest('weightGrams must be a non-negative integer');
    }
    res.json({ shippingCents: quoteShipping({ country, weightGrams, express: isExpress }) });
  });

  app.post('/orders', (req, res) => {
    res.status(201).json(placeOrder(stock, req.body ?? {}));
  });

  app.use(handleError);
  return app;
}
