import { prisma } from '../db.js';
import { AppError } from '../errors.js';
import { calculateTotals } from '../pricing.js';

const withItems = { items: { orderBy: { id: 'asc' } } };

// Rows are always locked in the same order, so two orders can't deadlock.
const byProductId = (a, b) => a.productId - b.productId;

/**
 * Reserves stock and creates the order in one transaction.
 * Any error thrown inside rolls everything back.
 */
export function createOrder({ customerName, customerEmail, items, expectedTotalCents }) {
  return prisma.$transaction(async (tx) => {
    const shortIds = new Set();

    for (const { productId, quantity } of [...items].sort(byProductId)) {
      // The stock check and the update are one SQL statement, so two buyers
      // can't both take the last item.
      const { count } = await tx.product.updateMany({
        where: { id: productId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count === 0) shortIds.add(productId);
    }

    // Read after the updates: reserved rows are now locked, so their prices
    // can't change before this transaction ends.
    const products = await tx.product.findMany({
      where: { id: { in: items.map((item) => item.productId) } },
    });
    const productsById = new Map(products.map((product) => [product.id, product]));

    const missing = items.filter((item) => !productsById.has(item.productId));
    if (missing.length > 0) {
      throw new AppError(
        409,
        'PRODUCT_UNAVAILABLE',
        'Some products are no longer available',
        missing.map(({ productId }) => ({ productId })),
      );
    }

    if (shortIds.size > 0) {
      throw new AppError(
        409,
        'INSUFFICIENT_STOCK',
        'Some products do not have enough stock',
        products
          .filter((product) => shortIds.has(product.id))
          .map(({ id, name, stock }) => ({ productId: id, name, available: stock })),
      );
    }

    const lines = items.map(({ productId, quantity }) => {
      const product = productsById.get(productId);
      return {
        productId,
        productName: product.name,
        unitPriceCents: product.priceCents,
        quantity,
      };
    });
    const totals = calculateTotals(lines);

    if (totals.totalCents !== expectedTotalCents) {
      throw new AppError(
        409,
        'TOTAL_CHANGED',
        'Prices have changed. Please review your cart and try again.',
        totals,
      );
    }

    return tx.order.create({
      data: { customerName, customerEmail, ...totals, items: { create: lines } },
      include: withItems,
    });
  });
}

export async function getOrder(id) {
  const order = await prisma.order.findUnique({ where: { id }, include: withItems });
  if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  return order;
}

/** Cancels the order and returns its items to stock, exactly once. */
export function cancelOrder(id) {
  return prisma.$transaction(async (tx) => {
    // Only one of several simultaneous requests can match CONFIRMED.
    const { count } = await tx.order.updateMany({
      where: { id, status: 'CONFIRMED' },
      data: { status: 'CANCELLED' },
    });

    const order = await tx.order.findUnique({ where: { id }, include: withItems });
    if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
    if (count === 0) {
      throw new AppError(409, 'ORDER_NOT_CANCELLABLE', 'This order is already cancelled');
    }

    for (const { productId, quantity } of [...order.items].sort(byProductId)) {
      await tx.product.update({
        where: { id: productId },
        data: { stock: { increment: quantity } },
      });
    }

    return order;
  });
}
