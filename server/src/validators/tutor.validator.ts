import { z } from 'zod';

const timePattern = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export const availabilitySchema = z.object({
  dayOfWeek: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']),
  startTime: z.string().regex(timePattern, 'Expected HH:mm'),
  endTime: z.string().regex(timePattern, 'Expected HH:mm'),
});

export type AvailabilityInput = z.infer<typeof availabilitySchema>;

export const updateTutorProfileSchema = z.object({
  bio: z.string().max(2000).optional(),
  subjectIds: z.array(z.number().int()).optional(),
});

export type UpdateTutorProfileInput = z.infer<typeof updateTutorProfileSchema>;
