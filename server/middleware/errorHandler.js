const errorHandler = (err, req, res, next) => {
  // Print error stack if available
  if (err && err.stack) {
    console.error(err.stack);
  } else {
    console.error(err);
  }

  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal Server Error';
  const isDev = process.env.NODE_ENV === 'development';

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: err.name === 'TokenExpiredError' ? 'Token has expired' : 'Invalid authentication token',
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      ...(isDev && { stack: err.stack })
    });
  }

  // Handle express-validator errors
  if (err.errors && Array.isArray(err.errors)) {
    return res.status(400).json({
      success: false,
      message: err.message || 'Validation failed',
      errors: err.errors,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      ...(isDev && { stack: err.stack })
    });
  }

  // Handle mongoose or custom validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message,
      errors: err.errors || undefined,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      ...(isDev && { stack: err.stack })
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
    ...(isDev && { stack: err.stack })
  });
};

export default errorHandler;