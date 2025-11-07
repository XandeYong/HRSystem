import { Router } from 'express';
import { body } from 'express-validator';
import {
  getLeaveTypes,
  getLeaveBalance,
  submitLeaveRequest,
  getLeaveHistory,
} from '../../controllers/employeeController';
import { validate } from '../../middleware/validate';

const router = Router();

const submitLeaveRequestValidation = [
  body('leaveId').isInt().withMessage('Valid leave ID is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('reason').optional().isString(),
];

router.get('/types', getLeaveTypes);
router.get('/balance', getLeaveBalance);
router.get('/history', getLeaveHistory);
router.post('/request', validate(submitLeaveRequestValidation), submitLeaveRequest);

export default router;

