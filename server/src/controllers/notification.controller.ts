import { Request, Response } from 'express';
import { Notification, PushToken } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { asyncHandler } from '../utils/asyncHandler';
import { registerPushTokenSchema } from '../validators/notification.validator';

export const registerPushToken = asyncHandler(async (req: Request, res: Response) => {
  const input = registerPushTokenSchema.parse(req.body);
  const [token] = await PushToken.findOrCreate({
    where: { expoPushToken: input.expoPushToken },
    defaults: { userId: req.user!.sub, expoPushToken: input.expoPushToken, deviceInfo: input.deviceInfo ?? null },
  });
  if (token.userId !== req.user!.sub) {
    await token.update({ userId: req.user!.sub, deviceInfo: input.deviceInfo ?? null });
  }
  res.status(201).json(token);
});

export const listMyNotifications = asyncHandler(async (req: Request, res: Response) => {
  const notifications = await Notification.findAll({
    where: { userId: req.user!.sub },
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
  res.json(notifications);
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const notification = await Notification.findOne({ where: { id: req.params.id, userId: req.user!.sub } });
  if (!notification) throw new ApiError(404, 'Notification not found');
  await notification.update({ isRead: true });
  res.json(notification);
});
