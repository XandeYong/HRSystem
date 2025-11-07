import { Router } from 'express';
import { body } from 'express-validator';
import {
  getLeavePolicies,
  createLeavePolicy,
  updateLeavePolicy,
  deleteLeavePolicy,
} from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const createLeavePolicyValidation = [
  body('level')
    .isIn(['Junior', 'Senior', 'Manager'])
    .withMessage('Valid level is required'),
  body('type').notEmpty().withMessage('Leave type is required'),
  body('officeDays').isInt().withMessage('Office days must be an integer'),
  body('description').optional().isString(),
  body('requiresAdvanceNotice').optional().isBoolean(),
  body('advanceNoticeDays').optional().isInt(),
];

const updateLeavePolicyValidation = [
  body('officeDays').optional().isInt(),
  body('description').optional().isString(),
  body('requiresAdvanceNotice').optional().isBoolean(),
  body('advanceNoticeDays').optional().isInt(),
];

router.get('/', getLeavePolicies);
router.post('/', validate(createLeavePolicyValidation), createLeavePolicy);
router.put('/:id', validate(updateLeavePolicyValidation), updateLeavePolicy);
router.delete('/:id', deleteLeavePolicy);

export default router;

