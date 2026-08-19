import { Request, Response } from 'express';
import { Booking, Feedback, Student, Tutor, User } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { asyncHandler } from '../utils/asyncHandler';
import { updateTutorStatusSchema, updateUserStatusSchema } from '../validators/admin.validator';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const role = req.query.role as string | undefined;
  const users = await User.findAll({
    where: role ? { role } : undefined,
    attributes: { exclude: ['passwordHash'] },
    include: [{ model: Student }, { model: Tutor }],
    order: [['createdAt', 'DESC']],
  });
  res.json(users);
});

export const updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = updateUserStatusSchema.parse(req.body);
  const user = await User.findByPk(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  await user.update({ isActive: input.isActive });
  res.json(user);
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await User.destroy({ where: { id: req.params.id } });
  if (!deleted) throw new ApiError(404, 'User not found');
  res.status(204).send();
});

export const updateTutorStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = updateTutorStatusSchema.parse(req.body);
  const tutor = await Tutor.findByPk(req.params.id);
  if (!tutor) throw new ApiError(404, 'Tutor not found');
  await tutor.update({ status: input.status });
  res.json(tutor);
});

export const reportSummary = asyncHandler(async (_req: Request, res: Response) => {
  const [usersByRole, bookingsByStatus] = await Promise.all([
    User.findAll({ attributes: ['role', [User.sequelize!.fn('COUNT', User.sequelize!.col('id')), 'count']], group: ['role'] }),
    Booking.findAll({
      attributes: ['status', [Booking.sequelize!.fn('COUNT', Booking.sequelize!.col('id')), 'count']],
      group: ['status'],
    }),
  ]);
  res.json({ usersByRole, bookingsByStatus });
});

export const reportTutorPerformance = asyncHandler(async (_req: Request, res: Response) => {
  const tutors = await Tutor.findAll({
    include: [
      { model: User, attributes: { exclude: ['passwordHash'] } },
      { model: Booking, as: 'bookings', include: [{ model: Feedback, as: 'feedback' }] },
    ],
  });

  const performance = tutors.map((tutor) => {
    const bookings = tutor.get('bookings') as InstanceType<typeof Booking>[];
    const completed = bookings.filter((b) => b.status === 'completed');
    const ratings = completed
      .map((b) => (b.get('feedback') as InstanceType<typeof Feedback> | null)?.rating)
      .filter((r): r is number => typeof r === 'number');
    const averageRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;

    return {
      tutorId: tutor.id,
      user: tutor.get('User'),
      totalSessions: bookings.length,
      completedSessions: completed.length,
      averageRating,
    };
  });

  res.json(performance);
});
