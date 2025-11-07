import { Router } from 'express';
import { getEmployeeDashboard } from '../../controllers/employeeController';

const router = Router();

router.get('/', getEmployeeDashboard);

export default router;

