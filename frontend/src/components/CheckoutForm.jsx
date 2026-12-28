import { useState } from 'react';
import { useNavigate } from 'react-router';
import { createOrder } from '../lib/api.js';
import { formatMoney } from '../lib/format.js';
import { useShop } from '../ShopContext.jsx';

// The cart on screen is out of date, so load fresh prices and stock.
const STALE_CART_CODES = ['INSUFFICIENT_STOCK', 'PRODUCT_UNAVAILABLE', 'TOTAL_CHANGED'];

function Field({ label, error, ...inputProps }) {
  const errorId = `${inputProps.name}-error`;

  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        required
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="mt-1 block min-h-12 w-full rounded-xl border border-line bg-paper px-4"
        {...inputProps}
      />
      {error && (
        <span id={errorId} className="mt-1 block text-sm text-danger">
          {error}
        </span>
      )}
    </label>
  );
}

export default function CheckoutForm() {
  const { cart, reload, clearCart } = useShop();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fieldError = (name) =>
    error?.code === 'VALIDATION_ERROR'
      ? error.details?.find((detail) => detail.field === name)?.message
      : undefined;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);

    try {
      const order = await createOrder({
        customerName: form.get('customerName'),
        customerEmail: form.get('customerEmail'),
        items: cart.lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        expectedTotalCents: cart.totalCents,
      });
      navigate(`/orders/${order.id}`, { replace: true });
      clearCart();
      reload();
    } catch (err) {
      if (STALE_CART_CODES.includes(err.code)) await reload();
      setError(err);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Field
        label="Full name"
        name="customerName"
        autoComplete="name"
        maxLength={100}
        error={fieldError('customerName')}
      />
      <Field
        label="Email"
        name="customerEmail"
        type="email"
        autoComplete="email"
        maxLength={254}
        error={fieldError('customerEmail')}
      />

      {error && (
        <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
          {error.message}
        </p>
      )}

      <button
        type="submit"
        className="btn-primary w-full"
        disabled={submitting || !cart.canCheckout}
      >
        {submitting ? 'Placing order…' : `Place order · ${formatMoney(cart.totalCents)}`}
      </button>
      <p className="text-center text-xs text-muted">This is a demo. No payment is taken.</p>
    </form>
  );
}
