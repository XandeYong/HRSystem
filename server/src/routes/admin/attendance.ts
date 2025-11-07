import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  getAttendances,
  createAttendance,
  updateAttendance,
  deleteAttendance,
} from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const createAttendanceValidation = [
  body('accountId').isInt().withMessage('Valid account ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('clockIn').optional().isString(),
  body('clockOut').optional().isString(),
  body('status')
    .isIn(['Present', 'Late', 'Absent', 'On Leave', 'Half-day'])
    .withMessage('Valid status is required'),
  body('notes').optional().isString(),
];

const updateAttendanceValidation = [
  body('clockIn').optional().isString(),
  body('clockOut').optional().isString(),
  body('status')
    .optional()
    .isIn(['Present', 'Late', 'Absent', 'On Leave', 'Half-day']),
  body('notes').optional().isString(),
];

router.get('/', getAttendances);
router.post('/', validate(createAttendanceValidation), createAttendance);
router.put('/:id', validate(updateAttendanceValidation), updateAttendance);
router.delete('/:id', deleteAttendance);

export default router;

