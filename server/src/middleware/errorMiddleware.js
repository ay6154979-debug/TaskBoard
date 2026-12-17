export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, _next) {
  if (err?.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid resource identifier.' });
  }

  if (err?.code === 11000) {
    return res.status(409).json({ message: 'Resource already exists.' });
  }

  if (err?.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors)[0]?.message || 'Validation failed.';
    return res.status(400).json({ message: firstMsg });
  }

  const status = err.status || 500;
  const message =
    status >= 500
      ? 'An unexpected server error occurred.'
      : err.message || 'Request failed.';

  if (status >= 500) {
    console.error('[TaskBoard Server Error]', err);
  }

  return res.status(status).json({ message });
}
