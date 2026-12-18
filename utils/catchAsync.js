// Wraps an async controller, so an error it throws reaches the error handler without a try/catch in every function.
const catchAsync = (handler) => (req, res, next) => handler(req, res, next).catch(next);

module.exports = { catchAsync };
