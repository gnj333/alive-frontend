import { z } from 'zod';

const login = z
  .string()
  .trim()
  .min(3, 'Минимум 3 символа')
  .max(32, 'Максимум 32 символа')
  .regex(/^[a-zA-Z0-9_.-]+$/, 'Используйте латиницу, цифры, точку, _ или -');
const password = z.string().min(8, 'Минимум 8 символов').max(128, 'Максимум 128 символов');

export const loginFormSchema = z.object({ login, password });
export const registerFormSchema = z
  .object({ login, password, repeatPassword: z.string() })
  .refine((value) => value.password === value.repeatPassword, {
    path: ['repeatPassword'],
    message: 'Пароли не совпадают',
  });

export type LoginForm = z.infer<typeof loginFormSchema>;
export type RegisterForm = z.infer<typeof registerFormSchema>;
