import { Router } from 'express';
import { body } from 'express-validator';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const createDepartmentValidation = [
  body('name').notEmpty().withMessage('Department name is required'),
  body('description').optional().isString(),
  body('customWorkHours').optional().isBoolean(),
  body('timezone').optional().isString(),
  body('startTime').optional().isString(),
  body('endTime').optional().isString(),
  body('lateThreshold').optional().isInt(),
  body('workingDays').optional().isString(),
];

const updateDepartmentValidation = [
  body('name').optional().notEmpty(),
  body('description').optional().isString(),
  body('customWorkHours').optional().isBoolean(),
];

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);
router.post('/', validate(createDepartmentValidation), createDepartment);
router.put('/:id', validate(updateDepartmentValidation), updateDepartment);
router.delete('/:id', deleteDepartment);

export default router;

