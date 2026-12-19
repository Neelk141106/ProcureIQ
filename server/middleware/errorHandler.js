export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    status: 'error',
    code: 'NOT_FOUND',
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  // Handle malformed MongoDB ObjectId CastError safely
  if (err?.name === 'CastError' && err?.kind === 'ObjectId') {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_ID',
      message: 'Invalid identifier format. Expected a valid MongoDB ObjectId.',
    });
    return;
  }

  // Handle Mongoose schema validation errors cleanly
  if (err?.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'Request data failed database validation.',
    });
    return;
  }

  // Handle malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    res.status(400).json({
      success: false,
      status: 'error',
      code: 'INVALID_JSON',
      message: 'Request body contains malformed JSON.',
    });
    return;
  }

  const statusCode = err?.statusCode || err?.status || 500;
  const isUnexpectedServerError = statusCode >= 500 && !err?.code;

  res.status(statusCode).json({
    success: false,
    status: 'error',
    ...(err?.code ? { code: err.code } : {}),
    message:
      isUnexpectedServerError && process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err?.message || 'Internal server error',
  });
}
