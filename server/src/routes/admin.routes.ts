import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import {
  deleteUser,
  listUsers,
  reportSummary,
  reportTutorPerformance,
  updateTutorStatus,
  updateUserStatus,
} from '../controllers/admin.controller';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);
router.patch('/tutors/:id/status', updateTutorStatus);
router.get('/reports/summary', reportSummary);
router.get('/reports/tutor-performance', reportTutorPerformance);

export default router;
