import { z } from 'zod';

export const registerPushTokenSchema = z.object({
  expoPushToken: z.string().min(1),
  deviceInfo: z.string().max(255).optional(),
});
export type RegisterPushTokenInput = z.infer<typeof registerPushTokenSchema>;
