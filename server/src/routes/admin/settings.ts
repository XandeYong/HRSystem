import { Router } from 'express';
import { body } from 'express-validator';
import { getSettings, updateSettings } from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const updateSettingsValidation = [
  body('name').optional().isString(),
  body('email').optional().isEmail(),
  body('address').optional().isString(),
  body('startTime').optional().isString(),
  body('endTime').optional().isString(),
  body('lateThreshold').optional().isInt(),
  body('timezone').optional().isString(),
];

router.get('/', getSettings);
router.put('/', validate(updateSettingsValidation), updateSettings);

export default router;

