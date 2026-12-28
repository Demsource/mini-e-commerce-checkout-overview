# Nook: mini e-commerce checkout

A small full-stack shop where customers browse products, manage a cart and place orders.

![Product catalog](docs/catalog.png)

**Stack:** React, Vite and Tailwind CSS · Node.js and Express · PostgreSQL and Prisma · Vitest

## Run it locally

You need **Node.js 22.12 or newer** (developed on the version in `.nvmrc`) and **Docker** with Docker Compose.

**1. Configure and start the database** from the project root:

```bash
cp .env.example .env
docker compose up -d --wait
```

On Linux you may need `sudo` before `docker`.

**2. Start the backend:**

```bash
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

**3. Start the frontend** in a second terminal, from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

If port 5432 or 3000 is already in use, change it in `.env`. For PostgreSQL, update `POSTGRES_PORT` and both database URLs.

`npm run db:seed` can be run again at any time to reset the products and their stock. To stop the database, run `docker compose down`. Add `-v` to delete its data too.

## Run the tests

```bash
cd backend && npm test    # needs the database to be running
cd frontend && npm test   # run from the project root
```

The backend tests use a separate `shop_test` database, which they create themselves. Your local data is not touched.

## What is included

**Core:** product catalog, adding and removing cart items, changing quantities, subtotal and total, creating orders, and saving orders with their items.

**Optional:** all six are implemented.

| Requirement | How it works |
|---|---|
| Inventory availability | Low-stock and sold-out labels, and quantities limited to what is available |
| No overselling | Stock is checked and reduced in one SQL update, and a database constraint forbids negative stock |
| Order statuses | `CONFIRMED` or `CANCELLED`. Cancelling returns the items to stock |
| Concurrent purchases | Row locks let only one buyer take the last item. Tests cover this with simultaneous requests |
| Transactions | Reserving stock and saving the order succeed or fail together |
| Server-side prices | The server calculates every amount from its own data |

## How checkout works

The browser sends product IDs, quantities and the total the customer saw. In one transaction, the server:

1. Reduces stock for each product, only where enough is left. Products are always updated in ID order, so two orders cannot deadlock.
2. Reads current prices and calculates the subtotal, shipping and total.
3. Compares its total with the one the customer saw. If they differ, the order is rejected and the customer is asked to review the cart.
4. Saves the order and its items.

If any step fails, everything is rolled back. The code is in [`backend/src/services/orderService.js`](backend/src/services/orderService.js).

## API

| Method and path | Purpose |
|---|---|
| `GET /api/products` | List products |
| `GET /api/shipping` | Shipping price and free shipping limit |
| `POST /api/orders` | Create an order |
| `GET /api/orders/:id` | Get an order with its items |
| `POST /api/orders/:id/cancel` | Cancel an order and restore stock |
| `GET /api/health` | Check that the API is running |

Example body for `POST /api/orders`:

```json
{
  "customerName": "Ann Smith",
  "customerEmail": "ann@example.com",
  "items": [{ "productId": 1, "quantity": 1 }],
  "expectedTotalCents": 8999
}
```

Errors always have the same shape: `{ "error": { "code", "message", "details" } }`. Invalid input returns 400, an unknown order 404, and a conflict such as low stock or a changed price 409.

## Project structure

```
backend/
  prisma/          schema, migrations and sample products
  src/routes/      HTTP endpoints
  src/services/    order logic and transactions
  tests/           API tests against a real PostgreSQL database
frontend/
  src/pages/       catalog, cart and order pages
  src/components/  reusable UI parts
  src/lib/         API client, cart logic and formatting
  tests/           cart logic and checkout flow
```

## Decisions and assumptions

- **Money is stored as integer cents** to avoid rounding errors.
- **Total = subtotal + shipping.** The assignment does not define the difference, so I chose $5 shipping, free from $50.
- **Guest checkout.** Accounts were not requested. Orders have random IDs, and anyone with an order's link can view and cancel it.
- **The cart is stored in the browser** and holds only product IDs and quantities, so prices and stock are always current.
- **Stock is reserved when the order is placed**, not when an item is added to the cart.
- **Order items keep a copy of the product name and price**, so later product changes do not alter past orders.
- **There is no payment step**, so new orders are confirmed immediately.

## What I would add next

- An idempotency key, so a retried request after a network failure cannot create a second order
- User accounts, so only the buyer can view or cancel an order
- Payments, with a pending status and stock released when payment fails
- Catalog pagination and search
- CI to run the tests on every push
