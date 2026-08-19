import { z } from 'zod';

const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export const createBookingSchema = z.object({
  tutorId: z.number().int(),
  subjectId: z.number().int(),
  scheduledDate: z.string().regex(dateOnlyPattern, 'Expected YYYY-MM-DD'),
  startTime: z.string().regex(timePattern, 'Expected HH:mm'),
  endTime: z.string().regex(timePattern, 'Expected HH:mm'),
  notes: z.string().max(1000).optional(),
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      label: z.string().max(255).optional(),
    })
    .optional(),
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const rescheduleBookingSchema = z.object({
  scheduledDate: z.string().regex(dateOnlyPattern, 'Expected YYYY-MM-DD'),
  startTime: z.string().regex(timePattern, 'Expected HH:mm'),
  endTime: z.string().regex(timePattern, 'Expected HH:mm'),
});
export type RescheduleBookingInput = z.infer<typeof rescheduleBookingSchema>;

export const updateBookingStatusSchema = z.object({
  status: z.enum(['approved', 'declined', 'completed', 'cancelled']),
});
export type UpdateBookingStatusInput = z.infer<typeof updateBookingStatusSchema>;

export const createFeedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
