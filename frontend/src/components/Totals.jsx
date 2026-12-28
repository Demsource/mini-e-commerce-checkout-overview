import { formatMoney } from '../lib/format.js';

/** Works for both the cart and a saved order. */
export default function Totals({ subtotalCents, shippingCents, totalCents }) {
  return (
    <dl className="space-y-2 tabular-nums">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd>{formatMoney(subtotalCents)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">Shipping</dt>
        <dd>{shippingCents === 0 ? 'Free' : formatMoney(shippingCents)}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <dt className="font-medium">Total</dt>
        <dd className="font-display text-2xl font-bold">{formatMoney(totalCents)}</dd>
      </div>
    </dl>
  );
}
