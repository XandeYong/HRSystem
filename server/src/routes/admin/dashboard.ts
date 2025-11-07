import { Router } from 'express';
import { 
  getDashboardStats, 
  getTodayClockInStatus, 
  getWeeklyOverview 
} from '../../controllers/adminController';

const router = Router();

router.get('/stats', getDashboardStats);
router.get('/today-clock-in', getTodayClockInStatus);
router.get('/weekly-overview', getWeeklyOverview);

export default router;

