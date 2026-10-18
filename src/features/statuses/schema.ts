import { z } from 'zod';

import type { StatusActivityType } from './api';

export const statusFormSchema = z.object({
  text: z.string().trim().max(1000, 'Не больше 1000 символов'),
  emoji: z.string().trim().max(32, 'Не больше 32 символов'),
  mood: z.string().trim().max(80, 'Не больше 80 символов'),
  activityType: z.custom<StatusActivityType | null>(),
  visibilityGroupIds: z.array(z.string()),
});

export type StatusForm = z.infer<typeof statusFormSchema>;
