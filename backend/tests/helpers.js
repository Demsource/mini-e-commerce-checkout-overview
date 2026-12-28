import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/db.js';

export const api = request(app);

export async function resetDatabase() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
}

export function createProduct(overrides = {}) {
  return prisma.product.create({
    data: {
      name: 'Mug',
      description: 'A test product',
      imageUrl: '/images/mug.svg',
      priceCents: 1000,
      stock: 10,
      ...overrides,
    },
  });
}

export async function stockOf(product) {
  const { stock } = await prisma.product.findUniqueOrThrow({ where: { id: product.id } });
  return stock;
}

export function placeOrder(items, expectedTotalCents, overrides = {}) {
  return api.post('/api/orders').send({
    customerName: 'Ann Smith',
    customerEmail: 'ann@example.com',
    items: items.map(([product, quantity]) => ({ productId: product.id, quantity })),
    expectedTotalCents,
    ...overrides,
  });
}
