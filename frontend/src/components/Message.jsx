import { Link } from 'react-router';

/** Full-page message for loading, empty and error states. */
export default function Message({ title, children, onRetry, linkToShop }) {
  return (
    <div className="py-24 text-center" role="status">
      <h1 className="text-3xl font-bold">{title}</h1>
      {children && <p className="mt-3 text-muted">{children}</p>}
      <div className="mt-8">
        {onRetry && (
          <button type="button" className="btn-primary" onClick={onRetry}>
            Try again
          </button>
        )}
        {linkToShop && (
          <Link to="/" className="btn-primary">
            Browse products
          </Link>
        )}
      </div>
    </div>
  );
}
