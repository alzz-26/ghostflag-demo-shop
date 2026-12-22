import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app.js';

const order = {
  items: [{ productId: 'mug-classic', quantity: 2 }],
  country: 'US',
  paymentToken: 'tok_demo',
};

describe('GET routes', () => {
  const app = createApp({ now: () => new Date(2026, 0, 1, 22) });

  it('reports health without advertising the framework', async () => {
    const response = await request(app).get('/health').expect(200, { status: 'ok' });
    expect(response.headers).not.toHaveProperty('x-powered-by');
  });

  it('lists products', async () => {
    const { body } = await request(app).get('/products').expect(200);
    expect(body).toHaveLength(6);
  });

  it('recommends related products', async () => {
    const { body } = await request(app).get('/products/mug-travel/recommendations').expect(200);
    expect(body[0].id).toBe('grinder-hand');
    await request(app).get('/products/nope/recommendations').expect(404);
  });

  it('searches products', async () => {
    const { body } = await request(app).get('/search?q=mug').expect(200);
    expect(body).toHaveLength(2);
  });

  it.each(['/search', '/search?q=%20', '/search?q=a&q=b'])('rejects %s', async (url) => {
    await request(app).get(url).expect(400, { error: 'q must be a non-empty string' });
  });

  it('resolves the customer theme', async () => {
    await request(app)
      .get('/customers/cust-ada/theme')
      .expect(200, { name: 'dynamic', palette: 'dark' });
    await request(app).get('/customers/nobody/theme').expect(404);
  });
});

describe('POST /shipping/quotes', () => {
  const app = createApp();

  it('quotes a parcel', async () => {
    await request(app)
      .post('/shipping/quotes')
      .send({ country: 'US', weightGrams: 3500 })
      .expect(200, { shippingCents: 980 });
  });

  it('rejects missing or invalid weights', async () => {
    await request(app).post('/shipping/quotes').expect(400);
    await request(app)
      .post('/shipping/quotes')
      .send({ country: 'US', weightGrams: -1 })
      .expect(400);
  });
});

describe('POST /orders', () => {
  it('creates an order', async () => {
    const { body } = await request(createApp()).post('/orders').send(order).expect(201);
    expect(body).toMatchObject({ customerId: 'guest', subtotalCents: 2500, totalCents: 3320 });
  });

  it('maps failures to client errors', async () => {
    const app = createApp();
    const tooMany = { ...order, items: [{ productId: 'grinder-hand', quantity: 9 }] };
    await request(app).post('/orders').expect(400);
    await request(app).post('/orders').send({ ...order, paymentToken: '' }).expect(402);
    await request(app).post('/orders').send(tooMany).expect(409);
  });

  it('rejects malformed JSON', async () => {
    await request(createApp())
      .post('/orders')
      .set('Content-Type', 'application/json')
      .send('{')
      .expect(400);
  });

  it('hides the details of unexpected errors', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    await request(createApp({ stock: null }))
      .post('/orders')
      .send(order)
      .expect(500, { error: 'Internal server error' });
    expect(logged).toHaveBeenCalledOnce();
    logged.mockRestore();
  });
});
