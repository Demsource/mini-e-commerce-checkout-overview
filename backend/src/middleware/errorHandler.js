import { AppError } from '../errors.js';

export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

// Express recognises error handlers by their four parameters.
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    const { status, code, message, details } = err;
    return res.status(status).json({ error: { code, message, details } });
  }

  // Errors from express.json(), such as malformed or oversized JSON.
  if (err.expose && err.status >= 400 && err.status < 500) {
    return res
      .status(err.status)
      .json({ error: { code: 'BAD_REQUEST', message: 'Request body could not be read' } });
  }

  console.error(err);
  res
    .status(500)
    .json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' } });
}
