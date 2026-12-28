import { Router } from 'express';
import { cancelOrder, createOrder, getOrder } from '../services/orderService.js';
import { createOrderSchema, orderIdSchema, validate } from '../validation.js';

export const ordersRouter = Router();

ordersRouter.post('/', async (req, res) => {
  const order = await createOrder(validate(createOrderSchema, req.body));
  res.status(201).location(`/api/orders/${order.id}`).json(order);
});

ordersRouter.get('/:id', async (req, res) => {
  res.json(await getOrder(validate(orderIdSchema, req.params.id)));
});

ordersRouter.post('/:id/cancel', async (req, res) => {
  res.json(await cancelOrder(validate(orderIdSchema, req.params.id)));
});
