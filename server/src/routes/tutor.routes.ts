import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import {
  addMyAvailability,
  deleteMyAvailability,
  getTutor,
  getTutorAvailability,
  listMyAvailability,
  listSubjects,
  listTutors,
  updateMyAvailability,
  updateMyProfile,
} from '../controllers/tutor.controller';

const router = Router();

router.use(authenticate);

router.get('/subjects', listSubjects);

router.get('/', listTutors);
router.get('/me/availability', authorize('tutor'), listMyAvailability);
router.post('/me/availability', authorize('tutor'), addMyAvailability);
router.patch('/me/availability/:id', authorize('tutor'), updateMyAvailability);
router.delete('/me/availability/:id', authorize('tutor'), deleteMyAvailability);
router.patch('/me', authorize('tutor'), updateMyProfile);

router.get('/:id', getTutor);
router.get('/:id/availability', getTutorAvailability);

export default router;
