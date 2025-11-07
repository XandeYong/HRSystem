import { Router } from 'express';
import { body } from 'express-validator';
import { getProfile, updateProfile } from '../../controllers/employeeController';
import { validate } from '../../middleware/validate';

const router = Router();

const updateProfileValidation = [
  body('fullName').optional().notEmpty(),
  body('phone').optional().isString(),
  body('dateOfBirth').optional().isISO8601(),
  body('nationality').optional().isString(),
  body('country').optional().isString(),
  body('city').optional().isString(),
  body('address').optional().isString(),
];

router.get('/', getProfile);
router.put('/', validate(updateProfileValidation), updateProfile);

export default router;

