import { z } from 'zod';

export const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  sessionId: z.string().trim().min(8).max(80).optional(),
});
