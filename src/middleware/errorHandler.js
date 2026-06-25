export function notFoundHandler(req, _res, next) {
  const error = new Error(`Ruta no encontrada: ${req.method} ${req.originalUrl}`);
  error.name = 'NotFoundError';
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || statusFromError(error);

  res.status(statusCode).json({
    success: false,
    error: error.name || 'Error',
    message: cleanMessage(error.message),
    details: error.errors ? Object.values(error.errors).map((item) => item.message) : undefined
  });
}

function statusFromError(error) {
  if (error.name === 'ValidationError' || error.name === 'CastError') return 400;
  if (error.name === 'NotFoundError') return 404;
  return 500;
}

function cleanMessage(message = 'Error interno del servidor') {
  return message.replace(/^Movie validation failed: /, '').replace(/^Cinema validation failed: /, '')
    .replace(/^Series validation failed: /, '');
}
