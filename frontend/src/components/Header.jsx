import { Link } from 'react-router';
import { useShop } from '../ShopContext.jsx';

export default function Header() {
  const { itemCount } = useShop();

  return (
    <header className="sticky top-0 z-10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="font-display text-2xl font-extrabold tracking-tight">
          nook<span className="text-accent">.</span>
        </Link>
        <Link
          to="/cart"
          aria-label={`Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          className="flex min-h-11 items-center gap-2 rounded-full bg-ink py-1.5 pr-2 pl-5 font-medium text-white transition hover:bg-accent"
        >
          Cart
          <span className="grid h-8 min-w-8 place-items-center rounded-full bg-white px-2 text-sm text-ink tabular-nums">
            {itemCount}
          </span>
        </Link>
      </div>
    </header>
  );
}
