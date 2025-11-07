import { Router } from 'express';
import { requireAdmin } from '../../middleware/auth';
import dashboardRoutes from './dashboard';
import attendanceRoutes from './attendance';
import employeesRoutes from './employees';
import departmentsRoutes from './departments';
import leaveRequestsRoutes from './leaveRequests';
import leavePoliciesRoutes from './leavePolicies';
import settingsRoutes from './settings';

const router = Router();

// All admin routes require admin authentication
router.use(requireAdmin);

router.use('/dashboard', dashboardRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/employees', employeesRoutes);
router.use('/departments', departmentsRoutes);
router.use('/leave-requests', leaveRequestsRoutes);
router.use('/leave-policies', leavePoliciesRoutes);
router.use('/settings', settingsRoutes);

export default router;

