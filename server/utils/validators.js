import { body, validationResult } from 'express-validator';

const eventValidationRules = () => {
  return [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty(),
    body('start_date').isISO8601(),
    body('location').trim().notEmpty()
  ];
};

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const extractedErrors = [];
  errors.array().map(err => extractedErrors.push({ [err.param]: err.msg }));

  return res.status(422).json({
    success: false,
    errors: extractedErrors
  });
};

export { eventValidationRules, validate };
