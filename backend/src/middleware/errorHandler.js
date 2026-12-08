function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier';
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account with that ${field} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const details = Object.values(err.errors).map((e) => e.message);
    message = details[0] || 'Validation failed';
  }

  if (statusCode >= 500) {
    console.error(`[API Error] ${req.method} ${req.originalUrl} -> ${statusCode}:`, err.name, message);
  } else if (statusCode !== 404) {
    console.warn(`[API Warning] ${req.method} ${req.originalUrl} -> ${statusCode}:`, message);
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

module.exports = { notFound, errorHandler };
