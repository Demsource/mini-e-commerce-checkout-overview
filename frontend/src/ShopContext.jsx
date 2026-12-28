import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProducts, getShipping } from './lib/api.js';
import { loadCart, saveCart, setQuantity, summarizeCart } from './lib/cart.js';

const ShopContext = createContext(null);

export const useShop = () => useContext(ShopContext);

/** Holds the product catalog and the cart for the whole app. */
export function ShopProvider({ children }) {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(null);
  const [items, setItems] = useState(loadCart);

  const reload = useCallback(async () => {
    try {
      const [products, shipping] = await Promise.all([getProducts(), getShipping()]);
      setCatalog({ products, shipping });
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const updateQuantity = useCallback((productId, quantity) => {
    setItems((current) => setQuantity(current, productId, quantity));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      products: catalog?.products,
      cart: catalog && summarizeCart(items, catalog.products, catalog.shipping),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      quantityOf: (productId) => items.find((item) => item.productId === productId)?.quantity ?? 0,
      // After a successful load, a failed refresh keeps showing the old data.
      loadError: catalog ? null : error,
      reload,
      updateQuantity,
      clearCart,
    }),
    [catalog, error, items, reload, updateQuantity, clearCart],
  );

  return <ShopContext value={value}>{children}</ShopContext>;
}
