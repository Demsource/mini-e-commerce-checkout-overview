import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

const order = {
  id: '11111111-1111-4111-8111-111111111111',
  customerName: 'Ann Smith',
  customerEmail: 'ann@example.com',
  status: 'CONFIRMED',
  subtotalCents: 2000,
  shippingCents: 500,
  totalCents: 2500,
  createdAt: '2026-01-01T12:00:00.000Z',
  items: [{ id: 1, productName: 'Mug', unitPriceCents: 1000, quantity: 2 }],
};

let products;
let orderResponse;
let submittedOrder;

beforeEach(() => {
  products = [
    { id: 1, name: 'Mug', description: '', imageUrl: '/mug.svg', priceCents: 1000, stock: 2 },
    { id: 2, name: 'Bag', description: '', imageUrl: '/bag.svg', priceCents: 1000, stock: 0 },
  ];
  orderResponse = () => Response.json(order, { status: 201 });
  submittedOrder = null;

  vi.stubGlobal('fetch', async (url, { method, body }) => {
    if (url === '/api/products') return Response.json(products);
    if (url === '/api/shipping') {
      return Response.json({ shippingCents: 500, freeShippingFromCents: 5000 });
    }
    if (url === '/api/orders' && method === 'POST') {
      submittedOrder = JSON.parse(body);
      return orderResponse();
    }
    if (url === `/api/orders/${order.id}`) return Response.json(order);
    throw new Error(`Unexpected request: ${method} ${url}`);
  });
});

async function addTwoMugsAndOpenCart() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  await user.click(await screen.findByRole('button', { name: 'Add Mug to cart' }));
  await user.click(screen.getByRole('button', { name: 'Add one Mug' }));
  // Stock is 2, so a third mug can't be added.
  expect(screen.getByRole('button', { name: 'Add one Mug' })).toBeDisabled();
  await user.click(screen.getByRole('link', { name: 'Cart, 2 items' }));
  return user;
}

async function submitOrder(user) {
  await user.type(screen.getByLabelText('Full name'), 'Ann Smith');
  await user.type(screen.getByLabelText('Email'), 'ann@example.com');
  await user.click(screen.getByRole('button', { name: /Place order/ }));
}

it('buys a product, shows the receipt and empties the cart', async () => {
  const user = await addTwoMugsAndOpenCart();
  await submitOrder(user);

  expect(await screen.findByText('Thank you, Ann Smith')).toBeInTheDocument();
  expect(submittedOrder).toEqual({
    customerName: 'Ann Smith',
    customerEmail: 'ann@example.com',
    items: [{ productId: 1, quantity: 2 }],
    expectedTotalCents: 2500,
  });
  expect(screen.getByRole('link', { name: 'Cart, 0 items' })).toBeInTheDocument();
});

it('keeps the cart and shows the new limit when stock runs out during checkout', async () => {
  const user = await addTwoMugsAndOpenCart();
  products[0].stock = 1; // Someone else bought one
  orderResponse = () =>
    Response.json(
      { error: { code: 'INSUFFICIENT_STOCK', message: 'Not enough stock' } },
      { status: 409 },
    );
  await submitOrder(user);

  expect(await screen.findByRole('alert')).toHaveTextContent('Not enough stock');
  expect(screen.getByText(/Only 1 available/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Place order/ })).toBeDisabled();

  await user.click(screen.getByRole('button', { name: 'Remove one Mug' }));
  expect(screen.getByRole('button', { name: /Place order/ })).toBeEnabled();
});

it('removes a product from the cart', async () => {
  const user = await addTwoMugsAndOpenCart();
  await user.click(screen.getByRole('button', { name: 'Remove Mug from cart' }));

  expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
});

it('does not allow adding a sold-out product', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  expect(await screen.findByRole('button', { name: 'Bag is sold out' })).toBeDisabled();
});
