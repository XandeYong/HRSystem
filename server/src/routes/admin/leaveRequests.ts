import { Router } from 'express';
import { body } from 'express-validator';
import {
  getLeaveRequests,
  getLeaveRequestById,
  updateLeaveRequest,
  deleteLeaveRequest,
} from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const updateLeaveRequestValidation = [
  body('status')
    .isIn(['Pending', 'Approved', 'Rejected', 'Cancelled'])
    .withMessage('Valid status is required'),
  body('reviewNotes').optional().isString(),
];

router.get('/', getLeaveRequests);
router.get('/:id', getLeaveRequestById);
router.put('/:id', validate(updateLeaveRequestValidation), updateLeaveRequest);
router.delete('/:id', deleteLeaveRequest);

export default router;

