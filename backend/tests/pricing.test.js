import { describe, expect, it } from 'vitest';
import { calculateTotals } from '../src/pricing.js';

describe('calculateTotals', () => {
  it('multiplies price by quantity and adds shipping', () => {
    const lines = [
      { unitPriceCents: 1199, quantity: 2 },
      { unitPriceCents: 950, quantity: 1 },
    ];

    expect(calculateTotals(lines)).toEqual({
      subtotalCents: 3348,
      shippingCents: 500,
      totalCents: 3848,
    });
  });

  it('charges shipping one cent below the free shipping limit', () => {
    expect(calculateTotals([{ unitPriceCents: 4999, quantity: 1 }]).totalCents).toBe(5499);
  });

  it('ships for free from exactly the limit', () => {
    expect(calculateTotals([{ unitPriceCents: 5000, quantity: 1 }]).totalCents).toBe(5000);
  });
});
