export class HttpError extends Error {
  constructor(status, message, details = undefined) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Eroare custom aruncată din validare / servicii
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.status === 400 ? 'Validation Error' : err.status === 404 ? 'Not Found' : 'Conflict',
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // JSON invalid în body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON payload',
    });
  }

  // Erori Prisma cunoscute
  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'Conflict',
      message: 'A record with the same unique value already exists',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Not Found',
      message: 'The requested resource was not found',
    });
  }

  console.error('Unhandled error:', err);
  return res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred on the server',
  });
}
