import { prisma } from '../src/db.js';

const products = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear headphones with noise cancelling and 30-hour battery life.',
    imageUrl: '/images/headphones.svg',
    priceCents: 8999,
    stock: 12,
  },
  {
    name: 'Mechanical Keyboard',
    description: 'Compact keyboard with tactile switches and white backlight.',
    imageUrl: '/images/keyboard.svg',
    priceCents: 7450,
    stock: 8,
  },
  {
    name: 'Wireless Mouse',
    description: 'Lightweight mouse with silent buttons and USB-C charging.',
    imageUrl: '/images/mouse.svg',
    priceCents: 2999,
    stock: 25,
  },
  {
    name: 'Laptop Stand',
    description: 'Adjustable aluminium stand for laptops up to 16 inches.',
    imageUrl: '/images/stand.svg',
    priceCents: 3495,
    stock: 15,
  },
  {
    name: 'Desk Lamp',
    description: 'Dimmable LED lamp with warm and cool light.',
    imageUrl: '/images/lamp.svg',
    priceCents: 2250,
    stock: 3,
  },
  {
    name: 'Ceramic Mug',
    description: 'Simple 350 ml mug, dishwasher safe.',
    imageUrl: '/images/mug.svg',
    priceCents: 1199,
    stock: 40,
  },
  {
    name: 'Dotted Notebook',
    description: 'A5 hardcover notebook with 160 dotted pages.',
    imageUrl: '/images/notebook.svg',
    priceCents: 950,
    stock: 1,
  },
  {
    name: 'Canvas Backpack',
    description: 'Water-resistant 20 l backpack with a laptop sleeve.',
    imageUrl: '/images/backpack.svg',
    priceCents: 5900,
    stock: 0,
  },
];

// Safe to run repeatedly: existing products are reset to the values above.
try {
  for (const product of products) {
    await prisma.product.upsert({
      where: { name: product.name },
      create: product,
      update: product,
    });
  }
  console.log(`Seeded ${products.length} products`);
} finally {
  await prisma.$disconnect();
}
