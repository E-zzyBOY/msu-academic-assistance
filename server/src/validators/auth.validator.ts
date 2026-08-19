import { z } from 'zod';

export const registerSchema = z.discriminatedUnion('role', [
  z.object({
    role: z.literal('student'),
    email: z.string().email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    phone: z.string().optional(),
    studentNumber: z.string().optional(),
    program: z.string().optional(),
    yearLevel: z.number().int().min(1).max(6).optional(),
  }),
  z.object({
    role: z.literal('tutor'),
    email: z.string().email(),
    password: z.string().min(8),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    phone: z.string().optional(),
    bio: z.string().optional(),
    subjectIds: z.array(z.number().int()).optional(),
  }),
]);

export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
