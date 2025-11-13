import { body, query, validationResult } from 'express-validator';

export const eventValidationRules = [
  body('site_id')
    .notEmpty()
    .withMessage('site_id is required')
    .isString()
    .withMessage('site_id must be a string'),
  body('event_type')
    .notEmpty()
    .withMessage('event_type is required')
    .isString()
    .withMessage('event_type must be a string'),
  body('path')
    .optional()
    .isString()
    .withMessage('path must be a string'),
  body('user_id')
    .optional()
    .isString()
    .withMessage('user_id must be a string'),
  body('timestamp')
    .notEmpty()
    .withMessage('timestamp is required')
    .isISO8601()
    .withMessage('timestamp must be a valid ISO 8601 date'),
];

export const statsValidationRules = [
  query('site_id')
    .notEmpty()
    .withMessage('site_id is required')
    .isString()
    .withMessage('site_id must be a string'),
  query('date')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('date must be in YYYY-MM-DD format'),
];

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
}
