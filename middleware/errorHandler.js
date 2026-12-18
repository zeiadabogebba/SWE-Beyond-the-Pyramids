const { AppError } = require('../utils/AppError');
const { safeRedirect } = require('../utils/redirect');

// Every error ends up here: the API answers with JSON, and pages show an error page or the login page.
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  if (err.name === 'CastError')         err = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  if (err.code === 11000)               err = new AppError(`Duplicate value for field: ${Object.keys(err.keyValue)[0]}.`, 400);
  if (err.name === 'ValidationError')   err = new AppError(`Invalid input: ${Object.values(err.errors).map(e => e.message).join('. ')}`, 400);
  if (err.name === 'JsonWebTokenError') err = new AppError('Invalid token. Please log in again.', 401);
  if (err.name === 'TokenExpiredError') err = Object.assign(new AppError('Your session has ended. Please log in again.', 401), { sessionEnded: true });

  if (err.name === 'MulterError')       err = new AppError(err.code === 'LIMIT_FILE_SIZE' ? 'The image is too large.' : err.message, 400);

  if (req.path.startsWith('/api')) {
    return res.status(err.statusCode).json({ status: err.status, message: err.message });
  }

  if (err.statusCode === 401) {
    const query = new URLSearchParams();
    const back = safeRedirect(req.originalUrl);
    if (back) query.set('redirect', back);
    if (err.sessionEnded) query.set('ended', '1');
    return res.redirect('/login' + (query.size ? '?' + query : ''));
  }
  if (err.statusCode === 403) return res.status(403).render('error403', { message: err.message });
  if (err.statusCode === 404) return res.status(404).render('error404', { message: err.message });
  return res.status(500).render('error500', { message: err.message });
};

module.exports = { errorHandler };
