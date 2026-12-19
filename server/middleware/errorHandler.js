export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    status: 'error',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    success: false,
    status: 'error',
    message: err.message || 'Internal server error',
  });
}

