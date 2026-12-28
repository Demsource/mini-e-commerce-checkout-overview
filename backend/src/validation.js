import { z } from 'zod';
import { AppError } from './errors.js';

const MAX_POSTGRES_INT = 2_147_483_647;

export const orderIdSchema = z.uuid('Invalid order ID');

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1, 'Name is required').max(100),
  customerEmail: z.string().trim().max(254).pipe(z.email('Enter a valid email')),
  items: z
    .array(
      z.object({
        productId: z.int().positive().max(MAX_POSTGRES_INT),
        quantity: z.int().min(1).max(100),
      }),
    )
    .min(1, 'Cart is empty')
    .max(50)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, {
      message: 'Each product may appear only once',
    }),
  // The total the customer saw. It is only compared, never used as the price.
  expectedTotalCents: z.int().nonnegative(),
});

export function validate(schema, input) {
  const result = schema.safeParse(input);
  if (result.success) return result.data;

  throw new AppError(
    400,
    'VALIDATION_ERROR',
    'Some of the submitted data is invalid',
    result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  );
}
