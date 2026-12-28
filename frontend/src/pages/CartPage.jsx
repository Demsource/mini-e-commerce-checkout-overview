import CartLine from '../components/CartLine.jsx';
import CheckoutForm from '../components/CheckoutForm.jsx';
import Message from '../components/Message.jsx';
import Totals from '../components/Totals.jsx';
import { formatMoney } from '../lib/format.js';
import { useShop } from '../ShopContext.jsx';

function FreeShippingProgress({ subtotalCents, untilFreeShippingCents }) {
  const percent = (subtotalCents / (subtotalCents + untilFreeShippingCents)) * 100;

  return (
    <div className="mb-6">
      <p className="text-sm font-medium">
        {untilFreeShippingCents > 0
          ? `${formatMoney(untilFreeShippingCents)} away from free shipping`
          : 'You have free shipping'}
      </p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className="h-full rounded-full bg-accent transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

export default function CartPage() {
  const { cart, loadError, reload } = useShop();

  if (loadError) {
    return (
      <Message title="Your cart didn't load" onRetry={reload}>
        {loadError.message}
      </Message>
    );
  }
  if (!cart) return <Message title="Loading your cart…" />;
  if (cart.lines.length === 0) {
    return (
      <Message title="Your cart is empty" linkToShop>
        Your desk is waiting.
      </Message>
    );
  }

  return (
    <>
      <title>Cart | Nook</title>
      <h1 className="pt-8 pb-8 text-4xl font-extrabold sm:text-5xl">Your cart</h1>
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
        <ul className="border-b border-line">
          {cart.lines.map((line) => (
            <CartLine key={line.product.id} line={line} />
          ))}
        </ul>
        <section aria-label="Checkout" className="rounded-3xl bg-white p-6 lg:sticky lg:top-24">
          <FreeShippingProgress {...cart} />
          <Totals {...cart} />
          <div className="mt-6">
            <CheckoutForm />
          </div>
        </section>
      </div>
    </>
  );
}
