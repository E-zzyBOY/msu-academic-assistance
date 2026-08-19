import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import {
  addFeedback,
  createBooking,
  listMyBookingsAsStudent,
  listMyBookingsAsTutor,
  rescheduleBooking,
  updateBookingStatus,
} from '../controllers/booking.controller';

const router = Router();

router.use(authenticate);

router.post('/', authorize('student'), createBooking);
router.get('/mine', authorize('student'), listMyBookingsAsStudent);
router.get('/tutor', authorize('tutor'), listMyBookingsAsTutor);
router.patch('/:id/status', authorize('student', 'tutor', 'admin'), updateBookingStatus);
router.patch('/:id/reschedule', authorize('student', 'tutor'), rescheduleBooking);
router.post('/:id/feedback', authorize('student'), addFeedback);

export default router;
