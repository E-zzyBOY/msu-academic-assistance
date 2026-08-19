import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { listMyNotifications, markNotificationRead, registerPushToken } from '../controllers/notification.controller';

const router = Router();

router.use(authenticate);

router.post('/register-token', registerPushToken);
router.get('/', listMyNotifications);
router.patch('/:id/read', markNotificationRead);

export default router;
