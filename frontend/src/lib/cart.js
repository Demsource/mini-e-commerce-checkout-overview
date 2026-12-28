// The cart stores only [{ productId, quantity }]. Names, prices and stock always
// come from the server, so a saved cart never shows an outdated price.

const STORAGE_KEY = 'nook-cart';
const MAX_PER_PRODUCT = 100; // Same limit as the API

export const maxQuantity = (product) => Math.min(product.stock, MAX_PER_PRODUCT);

/** Adds, updates or (at zero) removes a product. Returns a new array. */
export function setQuantity(items, productId, quantity) {
  if (quantity <= 0) return items.filter((item) => item.productId !== productId);
  if (items.some((item) => item.productId === productId)) {
    return items.map((item) => (item.productId === productId ? { productId, quantity } : item));
  }
  return [...items, { productId, quantity }];
}

/** Combines the cart with current product data and calculates the totals. */
export function summarizeCart(items, products, { shippingCents, freeShippingFromCents }) {
  const productsById = new Map(products.map((product) => [product.id, product]));
  const lines = items
    .filter((item) => productsById.has(item.productId))
    .map(({ productId, quantity }) => {
      const product = productsById.get(productId);
      return {
        product,
        quantity,
        lineTotalCents: product.priceCents * quantity,
        exceedsStock: quantity > maxQuantity(product),
      };
    });

  const subtotalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);
  const shipping =
    lines.length === 0 || subtotalCents >= freeShippingFromCents ? 0 : shippingCents;

  return {
    lines,
    subtotalCents,
    shippingCents: shipping,
    totalCents: subtotalCents + shipping,
    untilFreeShippingCents: Math.max(0, freeShippingFromCents - subtotalCents),
    canCheckout: lines.length > 0 && !lines.some((line) => line.exceedsStock),
  };
}

const isValidItem = (item) =>
  Number.isInteger(item?.productId) && Number.isInteger(item?.quantity) && item.quantity > 0;

/** Saved data can be missing, blocked or edited by hand, so it is checked. */
export function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(isValidItem) : [];
  } catch {
    return [];
  }
}

export function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage is blocked or full: the cart still works until the page closes.
  }
}
