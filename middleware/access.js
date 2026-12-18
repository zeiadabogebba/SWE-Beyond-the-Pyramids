const accessRules = require('../domain/access');
const { AppError } = require('../utils/AppError');

const roleOf = (req) => (req.user ? req.user.role : 'Guest');

// Stops visitors whom the admin does not let into a page. Without a path it checks the page being opened.
const canOpen = (path) => async (req, res, next) => {
  try {
    const rules = await accessRules.get();
    if (rules.allows(roleOf(req), path || req.path)) return next();
    next(req.user ? new AppError('This page is not available for your account.', 403) : new AppError('Please log in to open this page.', 401));
  } catch (err) {
    next(err);
  }
};

module.exports = { canOpen, roleOf };
