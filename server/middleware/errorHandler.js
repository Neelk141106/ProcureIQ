export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    status: 'error',
    code: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  const isUnexpectedServerError = statusCode >= 500 && !err.code;

  res.status(statusCode).json({
    success: false,
    status: 'error',
    ...(err.code ? { code: err.code } : {}),
    message:
      isUnexpectedServerError && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message || 'Internal server error',
  });
}

