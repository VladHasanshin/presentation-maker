import { z } from 'zod';

const PASSWORD_PATTERN = /^[\x21-\x7E]+$/;
const PASSWORD_PATTERN_ERROR = 'Пароль может содержать только английские буквы, цифры и символы без пробелов';

export const RegisterSchema = z.object({
  email: z.email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов').regex(PASSWORD_PATTERN, PASSWORD_PATTERN_ERROR),
  passwordConfirm: z.string()
}).refine(data => data.password === data.passwordConfirm, {
  error: 'Пароли не совпадают',
  path: ['passwordConfirm']
});

export const LoginSchema = z.object({
  email: z.email('Некорректный email'),
  password: z.string().min(6, 'Пароль должен содержать минимум 6 символов').regex(PASSWORD_PATTERN, PASSWORD_PATTERN_ERROR)
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
