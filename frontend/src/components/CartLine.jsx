import { maxQuantity } from '../lib/cart.js';
import { formatMoney } from '../lib/format.js';
import { useShop } from '../ShopContext.jsx';
import QuantityStepper from './QuantityStepper.jsx';

export default function CartLine({ line }) {
  const { updateQuantity } = useShop();
  const { product, quantity, lineTotalCents, exceedsStock } = line;
  const available = maxQuantity(product);

  return (
    <li className="flex gap-4 border-t border-line py-5 sm:gap-6">
      <img
        src={product.imageUrl}
        alt=""
        width="112"
        height="112"
        className="size-20 rounded-2xl sm:size-28"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex justify-between gap-4">
          <div>
            <h2 className="text-lg leading-tight font-semibold">{product.name}</h2>
            <p className="mt-1 text-sm text-muted tabular-nums">
              {formatMoney(product.priceCents)} each
            </p>
          </div>
          <span className="font-medium tabular-nums">{formatMoney(lineTotalCents)}</span>
        </div>

        {exceedsStock && (
          <p className="text-sm font-medium text-danger">
            {available === 0
              ? 'Sold out. Remove it to continue.'
              : `Only ${available} available. Lower the quantity to continue.`}
          </p>
        )}

        <div className="flex items-center justify-between">
          <QuantityStepper product={product} quantity={quantity} />
          <button
            type="button"
            aria-label={`Remove ${product.name} from cart`}
            onClick={() => updateQuantity(product.id, 0)}
            className="min-h-11 px-2 text-sm text-muted underline underline-offset-4 hover:text-ink"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
