import { z } from 'zod';

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;

export const updateTutorStatusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
});
export type UpdateTutorStatusInput = z.infer<typeof updateTutorStatusSchema>;
