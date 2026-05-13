function errorMiddleware(err, req, res, _next) {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ success: false, message });
}

module.exports = { errorMiddleware };
