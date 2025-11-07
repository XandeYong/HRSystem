import { Router } from 'express';
import { requireEmployee } from '../../middleware/auth';
import dashboardRoutes from './dashboard';
import profileRoutes from './profile';
import leaveRoutes from './leave';
import historyRoutes from './history';
import attendanceRoutes from './attendance';

const router = Router();

// All employee routes require employee authentication
router.use(requireEmployee);

router.use('/dashboard', dashboardRoutes);
router.use('/profile', profileRoutes);
router.use('/leave', leaveRoutes);
router.use('/history', historyRoutes);
router.use('/attendance', attendanceRoutes);

export default router;

