import { randomUUID } from 'node:crypto';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { prisma } from '../src/db.js';
import { api, createProduct, placeOrder, resetDatabase, stockOf } from './helpers.js';

beforeEach(resetDatabase);
afterAll(() => prisma.$disconnect());

describe('GET /api/products', () => {
  it('lists products with price and stock', async () => {
    await createProduct({ name: 'Mug', priceCents: 1199, stock: 4 });

    const res = await api.get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ name: 'Mug', priceCents: 1199, stock: 4 });
  });
});

describe('POST /api/orders', () => {
  it('saves the order with its items and reduces stock', async () => {
    const mug = await createProduct({ name: 'Mug', priceCents: 1000, stock: 10 });
    const lamp = await createProduct({ name: 'Lamp', priceCents: 1500, stock: 3 });

    const res = await placeOrder([[mug, 2], [lamp, 1]], 4000);

    expect(res.status).toBe(201);
    const saved = await prisma.order.findUnique({
      where: { id: res.body.id },
      include: { items: { orderBy: { productId: 'asc' } } },
    });
    expect(saved).toMatchObject({
      customerName: 'Ann Smith',
      customerEmail: 'ann@example.com',
      status: 'CONFIRMED',
      subtotalCents: 3500,
      shippingCents: 500,
      totalCents: 4000,
      items: [
        { productId: mug.id, productName: 'Mug', unitPriceCents: 1000, quantity: 2 },
        { productId: lamp.id, productName: 'Lamp', unitPriceCents: 1500, quantity: 1 },
      ],
    });
    expect(await stockOf(mug)).toBe(8);
    expect(await stockOf(lamp)).toBe(2);
  });

  it('ignores prices sent by the client', async () => {
    const mug = await createProduct({ priceCents: 1000 });

    const res = await placeOrder([], 1500, {
      items: [{ productId: mug.id, quantity: 1, unitPriceCents: 1, priceCents: 1 }],
      totalCents: 1,
    });

    expect(res.status).toBe(201);
    expect(res.body.totalCents).toBe(1500);
    expect(res.body.items[0].unitPriceCents).toBe(1000);
  });

  it('rejects the order when the price changed after the customer saw it', async () => {
    const mug = await createProduct({ priceCents: 1000, stock: 10 });
    await prisma.product.update({ where: { id: mug.id }, data: { priceCents: 1200 } });

    const res = await placeOrder([[mug, 1]], 1500);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({
      code: 'TOTAL_CHANGED',
      details: { totalCents: 1700 },
    });
    expect(await prisma.order.count()).toBe(0);
    expect(await stockOf(mug)).toBe(10);
  });

  it('rolls back everything when one product is short on stock', async () => {
    const mug = await createProduct({ name: 'Mug', stock: 10 });
    const lamp = await createProduct({ name: 'Lamp', stock: 1 });

    const res = await placeOrder([[mug, 2], [lamp, 2]], 4500);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatchObject({
      code: 'INSUFFICIENT_STOCK',
      details: [{ productId: lamp.id, name: 'Lamp', available: 1 }],
    });
    expect(await prisma.order.count()).toBe(0);
    expect(await stockOf(mug)).toBe(10);
    expect(await stockOf(lamp)).toBe(1);
  });

  it('allows buying exactly the remaining stock', async () => {
    const mug = await createProduct({ stock: 2 });

    expect((await placeOrder([[mug, 2]], 2500)).status).toBe(201);
    expect(await stockOf(mug)).toBe(0);
  });

  it('rejects a product that does not exist', async () => {
    const res = await placeOrder([[{ id: 999_999 }, 1]], 1500);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('PRODUCT_UNAVAILABLE');
  });

  it.each([
    ['an empty cart', { items: [] }, 'items'],
    ['a zero quantity', { items: [{ productId: 1, quantity: 0 }] }, 'items.0.quantity'],
    ['a fractional quantity', { items: [{ productId: 1, quantity: 1.5 }] }, 'items.0.quantity'],
    [
      'a repeated product',
      { items: [{ productId: 1, quantity: 1 }, { productId: 1, quantity: 1 }] },
      'items',
    ],
    ['a blank name', { customerName: '   ' }, 'customerName'],
    ['an invalid email', { customerEmail: 'not-an-email' }, 'customerEmail'],
  ])('rejects %s', async (_label, overrides, field) => {
    const res = await placeOrder([[{ id: 1 }, 1]], 1500, overrides);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((detail) => detail.field)).toContain(field);
  });

  it('rejects malformed JSON without a server error', async () => {
    const res = await api.post('/api/orders').type('json').send('{');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });
});

describe('concurrent purchases', () => {
  it('sells the last item to only one of ten buyers', async () => {
    const mug = await createProduct({ stock: 1 });

    const responses = await Promise.all(
      Array.from({ length: 10 }, () => placeOrder([[mug, 1]], 1500)),
    );

    const statuses = responses.map((res) => res.status).sort();
    expect(statuses).toEqual([201, ...Array(9).fill(409)]);
    expect(await prisma.order.count()).toBe(1);
    expect(await stockOf(mug)).toBe(0);
  });

  it('does not deadlock when carts list products in opposite order', async () => {
    const mug = await createProduct({ name: 'Mug', stock: 10 });
    const lamp = await createProduct({ name: 'Lamp', stock: 10 });

    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        placeOrder(i % 2 ? [[mug, 1], [lamp, 1]] : [[lamp, 1], [mug, 1]], 2500),
      ),
    );

    expect(responses.map((res) => res.status)).toEqual(Array(10).fill(201));
    expect(await stockOf(mug)).toBe(0);
    expect(await stockOf(lamp)).toBe(0);
  });
});

describe('GET /api/orders/:id', () => {
  it('returns a saved order', async () => {
    const mug = await createProduct();
    const { body: created } = await placeOrder([[mug, 1]], 1500);

    const res = await api.get(`/api/orders/${created.id}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(created);
  });

  it('keeps the original price after the product price changes', async () => {
    const mug = await createProduct({ priceCents: 1000 });
    const { body: created } = await placeOrder([[mug, 1]], 1500);
    await prisma.product.update({ where: { id: mug.id }, data: { priceCents: 9999 } });

    const res = await api.get(`/api/orders/${created.id}`);

    expect(res.body.items[0].unitPriceCents).toBe(1000);
    expect(res.body.totalCents).toBe(1500);
  });

  it('returns 404 for an unknown order and 400 for an invalid ID', async () => {
    expect((await api.get(`/api/orders/${randomUUID()}`)).status).toBe(404);
    expect((await api.get('/api/orders/abc')).status).toBe(400);
  });
});

describe('POST /api/orders/:id/cancel', () => {
  it('cancels once and restores stock once, even with simultaneous requests', async () => {
    const mug = await createProduct({ stock: 5 });
    const { body: order } = await placeOrder([[mug, 3]], 3500);
    expect(await stockOf(mug)).toBe(2);

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => api.post(`/api/orders/${order.id}/cancel`)),
    );

    expect(responses.map((res) => res.status).sort()).toEqual([200, 409, 409, 409, 409]);
    expect(responses.find((res) => res.status === 200).body.status).toBe('CANCELLED');
    expect(await stockOf(mug)).toBe(5);
  });

  it('returns 404 for an unknown order', async () => {
    expect((await api.post(`/api/orders/${randomUUID()}/cancel`)).status).toBe(404);
  });
});
