/**
 * Global Error Handler
 * Catches unhandled errors in Express routes and sends a clean JSON response.
 * Prevents stack traces from leaking in production.
 */
function errorHandler(err, req, res, _next) {
  console.error('[Server Error]', err.stack || err.message || err);

  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  res.status(statusCode).json({ error: message });
}

module.exports = { errorHandler };
