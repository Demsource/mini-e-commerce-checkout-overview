import { formatMoney } from '../lib/format.js';
import { useShop } from '../ShopContext.jsx';
import QuantityStepper from './QuantityStepper.jsx';

const LOW_STOCK = 5;

function stockLabel(stock) {
  if (stock === 0) return 'Sold out';
  if (stock <= LOW_STOCK) return `Only ${stock} left`;
  return null;
}

export default function ProductCard({ product }) {
  const { quantityOf, updateQuantity } = useShop();
  const quantity = quantityOf(product.id);
  const soldOut = product.stock === 0;
  const label = stockLabel(product.stock);

  return (
    <li className="group flex flex-col">
      <div className="relative overflow-hidden rounded-3xl">
        <img
          src={product.imageUrl}
          alt=""
          width="400"
          height="400"
          className={`aspect-square w-full transition duration-500 ${
            soldOut ? 'opacity-50 grayscale' : 'group-hover:scale-110 group-hover:-rotate-3'
          }`}
        />
        {label && (
          <span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-medium">
            {label}
          </span>
        )}
      </div>

      <h2 className="mt-4 text-lg leading-tight font-semibold">{product.name}</h2>
      <p className="mt-1 text-sm text-muted">{product.description}</p>

      <div className="mt-auto flex flex-col items-start justify-between gap-2 pt-4 sm:flex-row sm:items-center">
        <span className="font-medium tabular-nums">{formatMoney(product.priceCents)}</span>
        {quantity > 0 ? (
          <QuantityStepper product={product} quantity={quantity} />
        ) : (
          <button
            type="button"
            disabled={soldOut}
            aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
            onClick={() => updateQuantity(product.id, 1)}
            className="min-h-11.5 rounded-full border border-ink px-5 text-sm font-medium transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:border-line disabled:text-muted disabled:hover:bg-transparent"
          >
            {soldOut ? 'Sold out' : 'Add'}
          </button>
        )}
      </div>
    </li>
  );
}
