import { maxQuantity } from '../lib/cart.js';
import { useShop } from '../ShopContext.jsx';

const buttonClass =
  'grid size-11 place-items-center rounded-full text-xl transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:bg-transparent disabled:hover:text-muted/50';

export default function QuantityStepper({ product, quantity }) {
  const { updateQuantity } = useShop();
  const max = maxQuantity(product);

  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white">
      <button
        type="button"
        className={buttonClass}
        aria-label={`Remove one ${product.name}`}
        // Goes straight to the available amount if stock dropped below the cart.
        onClick={() => updateQuantity(product.id, Math.min(quantity - 1, max))}
      >
        −
      </button>
      <span className="min-w-6 text-center font-medium tabular-nums" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className={buttonClass}
        aria-label={`Add one ${product.name}`}
        disabled={quantity >= max}
        onClick={() => updateQuantity(product.id, quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
