import { Router } from 'express';
import { body } from 'express-validator';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../../controllers/adminController';
import { validate } from '../../middleware/validate';

const router = Router();

const createEmployeeValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('employeeId').optional().isString(),
  body('fullName').notEmpty().withMessage('Full name is required'),
];

const updateEmployeeValidation = [
  body('email').optional().isEmail(),
  body('fullName').optional().notEmpty(),
];

router.get('/', getEmployees);
router.get('/:id', getEmployeeById);
router.post('/', validate(createEmployeeValidation), createEmployee);
router.put('/:id', validate(updateEmployeeValidation), updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;

