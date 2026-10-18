import { z } from 'zod';

export const commentFormSchema = z.object({
  text: z.string().trim().min(1, 'Напишите комментарий').max(1000, 'Не больше 1000 символов'),
});

export type CommentForm = z.infer<typeof commentFormSchema>;
