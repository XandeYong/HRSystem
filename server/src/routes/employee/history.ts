import { Router } from 'express';
import { getAttendanceHistory } from '../../controllers/employeeController';

const router = Router();

router.get('/', getAttendanceHistory);

export default router;

