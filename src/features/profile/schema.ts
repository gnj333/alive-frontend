import { z } from 'zod';

export const editProfileSchema = z.object({
  displayName: z.string().max(80, 'Не больше 80 символов'),
  bio: z.string().max(500, 'Не больше 500 символов'),
  mood: z.string().max(80, 'Не больше 80 символов'),
});

export type EditProfileForm = z.infer<typeof editProfileSchema>;
