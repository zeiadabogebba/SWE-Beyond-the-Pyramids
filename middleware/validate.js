const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/AppError');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg).join('. ');
    return next(new AppError(messages, 400));
  }
  next();
};

// ---- rules used by more than one form
const age = (dob) => (Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000);

// Letters of any language, so Arabic names work too.
const nameRule = () => body('name')
  .isString().withMessage('Name is required').bail()
  .trim()
  .isLength({ min: 2, max: 100 }).withMessage('Name must be 2 to 100 characters')
  .matches(/^[\p{L}\p{M}\s'.-]+$/u).withMessage('Name must contain letters only');

const emailRule = () => body('email').isString().bail().isEmail().withMessage('Please provide a valid email').normalizeEmail();

const passwordRule = (field, label) => body(field)
  .isString().withMessage(`${label} is required`).bail()
  .isLength({ min: 6, max: 72 }).withMessage(`${label} must be at least 6 characters`)
  .matches(/[a-zA-Z]/).withMessage(`${label} must contain at least one letter`)
  .matches(/\d/).withMessage(`${label} must contain at least one number`)
  .matches(/[!@#$%^&*()\-+_=]/).withMessage(`${label} must contain at least one special character`);

// Details that may be left empty.
const personRules = () => [
  body('phone').optional({ values: 'falsy' }).isString().bail()
    .matches(/^[+\d\s()-]*$/).withMessage('Phone number may only contain digits')
    .custom((value) => { const n = value.replace(/\D/g, '').length; return n >= 7 && n <= 15; }).withMessage('Phone number must have 7 to 15 digits'),
  body('nationality').optional({ values: 'falsy' }).isString().bail().trim().isLength({ max: 60 }).withMessage('Please choose a nationality'),
  body('dob').optional({ values: 'falsy' })
    .isISO8601().withMessage('Please provide a valid date of birth').bail()
    .custom((value) => age(value) >= 18).withMessage('You must be at least 18 years old')
    .custom((value) => age(value) <= 100).withMessage('Age cannot exceed 100 years'),
];

const textRule = (field, label, min, max) => body(field)
  .isString().withMessage(`${label} is required`).bail()
  .trim()
  .isLength({ min, max }).withMessage(`${label} must be ${min} to ${max} characters`);

const optionalNumber = (field, label, range) => body(field).optional({ values: 'null' }).isFloat(range).withMessage(`${label} is not valid`);

// ---- forms
const validateRegister = [nameRule(), emailRule(), passwordRule('password', 'Password'), ...personRules(), handleValidationErrors];

const validateProfile = [nameRule(), ...personRules(), handleValidationErrors];

// An admin editing someone's account.
const validateUserEdit = [
  nameRule(),
  ...personRules(),
  body('image').optional().matches(/^data:image\/(jpeg|png|webp);base64,/).withMessage('Only JPEG, PNG, and WebP images are allowed'),
  handleValidationErrors,
];

const validateLogin = [
  emailRule(),
  body('password').isString().bail().notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// Used for new packages and for edits.
const validatePackage = [
  textRule('name', 'Package name', 3, 120),
  body('type').isIn(['single', 'day', 'week']).withMessage('Package type must be single, day, or week'),
  textRule('city', 'City', 1, 60),
  textRule('description', 'Description', 1, 5000),
  body('price').isFloat({ gt: 0 }).withMessage('Deluxe price must be a positive number'),
  optionalNumber('discountedPrice', 'Standard price', { gt: 0 })
    .custom((value, { req }) => Number(value) < Number(req.body.price)).withMessage('Standard price must be lower than the Deluxe price'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  optionalNumber('minGroup', 'Smallest group', { min: 1 }),
  optionalNumber('maxGroup', 'Largest group', { min: 1 })
    .custom((value, { req }) => Number(value) >= Number(req.body.minGroup || 1)).withMessage('The largest group cannot be smaller than the smallest group'),
  ...['duration', 'durationDays', 'nights', 'recommendedDuration'].map((field) => optionalNumber(field, 'Duration', { min: 0 })),
  handleValidationErrors,
];

const validateReview = [
  body('packageId').optional().isMongoId().withMessage('Choose what to review'),
  body('serviceId').optional().isMongoId().withMessage('Choose what to review'),
  body().custom((review) => !!review.packageId !== !!review.serviceId).withMessage('Choose one tour, hotel or activity to review'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  textRule('title', 'Review title', 1, 100),
  textRule('text', 'Review', 10, 2000),
  handleValidationErrors,
];

const validateContact = [
  body('name').optional({ values: 'falsy' }).isString().bail().trim().isLength({ max: 100 }).withMessage('Name is too long'),
  emailRule(),
  textRule('subject', 'Subject', 3, 150),
  textRule('message', 'Message', 10, 5000),
  handleValidationErrors,
];

const validatePasswordUpdate = [
  body('currentPassword').isString().bail().notEmpty().withMessage('Current password is required'),
  passwordRule('newPassword', 'New password'),
  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProfile,
  validateUserEdit,
  validatePackage,
  validateReview,
  validateContact,
  validatePasswordUpdate,
};
