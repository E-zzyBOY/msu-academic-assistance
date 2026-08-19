import { Request, Response } from 'express';
import { Booking, Feedback, Location, Student, Subject, Tutor, User } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { asyncHandler } from '../utils/asyncHandler';
import {
  createBookingSchema,
  createFeedbackSchema,
  rescheduleBookingSchema,
  updateBookingStatusSchema,
} from '../validators/booking.validator';
import { notifyUser } from '../services/push.service';

const fullInclude = [
  { model: Student, include: [{ model: User, attributes: { exclude: ['passwordHash'] } }] },
  { model: Tutor, include: [{ model: User, attributes: { exclude: ['passwordHash'] } }] },
  { model: Subject },
  { model: Location },
  { model: Feedback, as: 'feedback' },
];

async function requireStudentId(userId: number): Promise<number> {
  const student = await Student.findOne({ where: { userId } });
  if (!student) throw new ApiError(404, 'Student profile not found for this account');
  return student.id;
}

async function requireTutorId(userId: number): Promise<number> {
  const tutor = await Tutor.findOne({ where: { userId } });
  if (!tutor) throw new ApiError(404, 'Tutor profile not found for this account');
  return tutor.id;
}

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const input = createBookingSchema.parse(req.body);
  const studentId = await requireStudentId(req.user!.sub);

  const tutor = await Tutor.findOne({ where: { id: input.tutorId, status: 'approved' } });
  if (!tutor) throw new ApiError(404, 'Tutor not found or not approved');

  const booking = await Booking.create({
    studentId,
    tutorId: input.tutorId,
    subjectId: input.subjectId,
    scheduledDate: input.scheduledDate,
    startTime: input.startTime,
    endTime: input.endTime,
    notes: input.notes ?? null,
  });

  if (input.location) {
    await Location.create({ bookingId: booking.id, ...input.location, label: input.location.label ?? null });
  }

  await notifyUser({
    userId: tutor.userId as number,
    type: 'booking_created',
    title: 'New booking request',
    body: `You have a new tutoring request for ${input.scheduledDate} ${input.startTime}.`,
  });

  const full = await Booking.findByPk(booking.id, { include: fullInclude });
  res.status(201).json(full);
});

export const listMyBookingsAsStudent = asyncHandler(async (req: Request, res: Response) => {
  const studentId = await requireStudentId(req.user!.sub);
  const bookings = await Booking.findAll({ where: { studentId }, include: fullInclude, order: [['scheduledDate', 'DESC']] });
  res.json(bookings);
});

export const listMyBookingsAsTutor = asyncHandler(async (req: Request, res: Response) => {
  const tutorId = await requireTutorId(req.user!.sub);
  const bookings = await Booking.findAll({ where: { tutorId }, include: fullInclude, order: [['scheduledDate', 'DESC']] });
  res.json(bookings);
});

async function loadOwnedBooking(req: Request): Promise<InstanceType<typeof Booking>> {
  const booking = await Booking.findByPk(req.params.id, { include: fullInclude });
  if (!booking) throw new ApiError(404, 'Booking not found');

  if (req.user!.role === 'student') {
    const studentId = await requireStudentId(req.user!.sub);
    if (booking.studentId !== studentId) throw new ApiError(403, 'Not your booking');
  } else if (req.user!.role === 'tutor') {
    const tutorId = await requireTutorId(req.user!.sub);
    if (booking.tutorId !== tutorId) throw new ApiError(403, 'Not your booking');
  }
  return booking;
}

const TUTOR_ALLOWED_STATUSES = new Set(['approved', 'declined', 'completed', 'cancelled']);
const STUDENT_ALLOWED_STATUSES = new Set(['cancelled']);
const STATUS_NOTIFICATION_TYPE = {
  approved: 'booking_approved',
  declined: 'booking_declined',
  completed: 'booking_completed',
  cancelled: 'booking_cancelled',
} as const;

export const updateBookingStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = updateBookingStatusSchema.parse(req.body);
  const booking = await loadOwnedBooking(req);

  const allowed = req.user!.role === 'tutor' ? TUTOR_ALLOWED_STATUSES : STUDENT_ALLOWED_STATUSES;
  if (req.user!.role === 'admin') {
    // admins may set any status
  } else if (!allowed.has(status)) {
    throw new ApiError(403, `Your role cannot set status to "${status}"`);
  }

  await booking.update({ status });

  const notifyUserId =
    req.user!.role === 'student'
      ? (await Tutor.findByPk(booking.tutorId))?.userId
      : (await Student.findByPk(booking.studentId))?.userId;

  if (notifyUserId) {
    await notifyUser({
      userId: notifyUserId,
      type: STATUS_NOTIFICATION_TYPE[status],
      title: `Booking ${status}`,
      body: `Your session on ${booking.scheduledDate} has been ${status}.`,
    });
  }

  res.json(booking);
});

export const rescheduleBooking = asyncHandler(async (req: Request, res: Response) => {
  const input = rescheduleBookingSchema.parse(req.body);
  const booking = await loadOwnedBooking(req);

  if (!['pending', 'approved'].includes(booking.status)) {
    throw new ApiError(400, 'Only pending or approved bookings can be rescheduled');
  }

  await booking.update({ ...input, status: 'pending' });

  const tutor = await Tutor.findByPk(booking.tutorId);
  if (tutor) {
    await notifyUser({
      userId: tutor.userId as number,
      type: 'booking_created',
      title: 'Booking rescheduled',
      body: `A session was rescheduled to ${input.scheduledDate} ${input.startTime}.`,
    });
  }

  res.json(booking);
});

export const addFeedback = asyncHandler(async (req: Request, res: Response) => {
  const input = createFeedbackSchema.parse(req.body);
  const studentId = await requireStudentId(req.user!.sub);

  const booking = await Booking.findOne({ where: { id: req.params.id, studentId } });
  if (!booking) throw new ApiError(404, 'Booking not found');
  if (booking.status !== 'completed') throw new ApiError(400, 'Feedback can only be left on completed sessions');

  const existing = await Feedback.findOne({ where: { bookingId: booking.id } });
  if (existing) throw new ApiError(409, 'Feedback already submitted for this booking');

  const feedback = await Feedback.create({ bookingId: booking.id, ...input, comment: input.comment ?? null });
  res.status(201).json(feedback);
});
