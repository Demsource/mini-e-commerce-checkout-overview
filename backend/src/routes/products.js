import { Router } from 'express';
import { prisma } from '../db.js';

export const productsRouter = Router();

productsRouter.get('/', async (req, res) => {
  res.json(await prisma.product.findMany({ orderBy: { id: 'asc' } }));
});
