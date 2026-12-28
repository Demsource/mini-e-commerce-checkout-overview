import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import Message from '../components/Message.jsx';
import Totals from '../components/Totals.jsx';
import { cancelOrder, getOrder } from '../lib/api.js';
import { formatMoney } from '../lib/format.js';
import { useShop } from '../ShopContext.jsx';

const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default function OrderPage() {
  const { id } = useParams();
  const { reload } = useShop();
  const [order, setOrder] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  useEffect(() => {
    let ignore = false; // Skip the result if the page changed while loading
    getOrder(id)
      .then((data) => !ignore && setOrder(data))
      .catch((err) => !ignore && setLoadError(err));
    return () => {
      ignore = true;
    };
  }, [id]);

  async function handleCancel() {
    if (!window.confirm('Cancel this order?')) return;
    setCancelling(true);
    setCancelError(null);
    try {
      setOrder(await cancelOrder(id));
      reload(); // The items are back in stock
    } catch (err) {
      setCancelError(err);
    } finally {
      setCancelling(false);
    }
  }

  if (loadError) {
    return (
      <Message title="We couldn't open this order" linkToShop>
        {loadError.message}
      </Message>
    );
  }
  if (!order) return <Message title="Loading your order…" />;

  const cancelled = order.status === 'CANCELLED';

  return (
    <div className="mx-auto max-w-md pt-10">
      <title>Your order | Nook</title>
      <h1 className="text-center text-4xl font-extrabold sm:text-5xl">
        {cancelled ? 'Order cancelled' : `Thank you, ${order.customerName}`}
      </h1>

      <section aria-label="Receipt" className="mt-10">
        <div className="rounded-t-2xl bg-white px-6 pt-6 pb-8">
          <div className="flex items-start justify-between gap-4 text-sm">
            <div>
              <p className="font-medium">Order {order.id.slice(0, 8).toUpperCase()}</p>
              <p className="mt-1 text-muted">{formatDate(order.createdAt)}</p>
              <p className="text-muted break-all">{order.customerEmail}</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                cancelled ? 'bg-danger/10 text-danger' : 'bg-accent/10 text-accent'
              }`}
            >
              {cancelled ? 'Cancelled' : 'Confirmed'}
            </span>
          </div>

          <ul className="my-6 space-y-3 border-y border-dashed border-line py-6">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 tabular-nums">
                <span>
                  {item.productName} <span className="text-muted">× {item.quantity}</span>
                </span>
                <span>{formatMoney(item.unitPriceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>

          <Totals {...order} />
        </div>
        <div className="receipt-edge" />
      </section>

      {cancelError && (
        <p role="alert" className="mt-6 text-center text-sm text-danger">
          {cancelError.message}
        </p>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <Link to="/" className="btn-primary">
          Continue shopping
        </Link>
        {!cancelled && (
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelling}
            className="min-h-11 text-sm text-muted underline underline-offset-4 hover:text-danger"
          >
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </button>
        )}
      </div>
    </div>
  );
}
