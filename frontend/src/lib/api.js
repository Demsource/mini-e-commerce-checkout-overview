export class ApiError extends Error {
  constructor(code, message, details) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK_ERROR', 'Could not reach the shop. Check your connection.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const { code, message, details } = data?.error ?? {};
    throw new ApiError(code ?? 'UNKNOWN', message ?? 'Something went wrong', details);
  }
  return data;
}

export const getProducts = () => request('/products');
export const getShipping = () => request('/shipping');
export const createOrder = (order) => request('/orders', { method: 'POST', body: order });
export const getOrder = (id) => request(`/orders/${encodeURIComponent(id)}`);
export const cancelOrder = (id) =>
  request(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' });
