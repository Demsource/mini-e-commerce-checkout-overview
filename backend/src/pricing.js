export const SHIPPING_CENTS = 500;
export const FREE_SHIPPING_FROM_CENTS = 5000;

/** @param {{ unitPriceCents: number, quantity: number }[]} lines */
export function calculateTotals(lines) {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0,
  );
  const shippingCents = subtotalCents >= FREE_SHIPPING_FROM_CENTS ? 0 : SHIPPING_CENTS;

  return { subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents };
}
