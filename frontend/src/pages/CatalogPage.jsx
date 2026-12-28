import Message from '../components/Message.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useShop } from '../ShopContext.jsx';

export default function CatalogPage() {
  const { products, loadError, reload } = useShop();

  if (loadError) {
    return (
      <Message title="The shop didn't load" onRetry={reload}>
        {loadError.message}
      </Message>
    );
  }
  if (!products) return <Message title="Loading products…" />;

  return (
    <>
      <title>Nook: good things for your desk</title>
      <h1 className="max-w-3xl pt-10 pb-10 text-5xl leading-[0.95] font-extrabold sm:pt-16 sm:pb-14 sm:text-7xl">
        Good things for your desk.
      </h1>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </ul>
    </>
  );
}
