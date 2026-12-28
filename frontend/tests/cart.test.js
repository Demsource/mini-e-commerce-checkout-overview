import { describe, expect, it } from 'vitest';
import { loadCart, saveCart, setQuantity, summarizeCart } from '../src/lib/cart.js';

const mug = { id: 1, name: 'Mug', priceCents: 1000, stock: 10 };
const lamp = { id: 2, name: 'Lamp', priceCents: 2500, stock: 1 };
const shipping = { shippingCents: 500, freeShippingFromCents: 5000 };
const summarize = (items) => summarizeCart(items, [mug, lamp], shipping);

describe('setQuantity', () => {
  it('adds, updates and removes a product', () => {
    const added = setQuantity([], 1, 1);
    expect(added).toEqual([{ productId: 1, quantity: 1 }]);

    const updated = setQuantity(added, 1, 3);
    expect(updated).toEqual([{ productId: 1, quantity: 3 }]);

    expect(setQuantity(updated, 1, 0)).toEqual([]);
  });
});

describe('summarizeCart', () => {
  it('calculates subtotal, shipping and total', () => {
    const cart = summarize([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);

    expect(cart).toMatchObject({
      subtotalCents: 4500,
      shippingCents: 500,
      totalCents: 5000,
      untilFreeShippingCents: 500,
      canCheckout: true,
    });
  });

  it('ships for free from exactly the limit', () => {
    expect(summarize([{ productId: 1, quantity: 5 }])).toMatchObject({
      shippingCents: 0,
      totalCents: 5000,
    });
  });

  it('blocks checkout when the cart is empty or exceeds stock', () => {
    expect(summarize([]).canCheckout).toBe(false);
    expect(summarize([{ productId: 2, quantity: 2 }]).canCheckout).toBe(false);
  });

  it('leaves out products that no longer exist', () => {
    expect(summarize([{ productId: 99, quantity: 1 }]).lines).toEqual([]);
  });
});

describe('saved cart', () => {
  it('survives a page reload', () => {
    saveCart([{ productId: 1, quantity: 2 }]);
    expect(loadCart()).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it('ignores damaged data', () => {
    localStorage.setItem('nook-cart', 'not json');
    expect(loadCart()).toEqual([]);

    localStorage.setItem('nook-cart', '[null, {"productId":1,"quantity":-5}]');
    expect(loadCart()).toEqual([]);
  });
});
