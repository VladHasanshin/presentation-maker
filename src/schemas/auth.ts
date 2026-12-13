import { z } from 'zod';

export const RegisterSchema = z.object({
  email: z.email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов'),
  passwordConfirm: z.string()
}).refine(data => data.password === data.passwordConfirm, {
  error: 'Пароли не совпадают',
  path: ['passwordConfirm']
});

export const LoginSchema = z.object({
  email: z.email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов')
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
