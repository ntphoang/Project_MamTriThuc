import { z } from 'zod';
export const loginSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.').max(254),
  password: z.string().min(1, 'Cậu nhập mật khẩu nhé.').max(256),
});
export type LoginValues = z.infer<typeof loginSchema>;
export const registrationSchema = z
  .object({
    email: z.string().trim().email('Email chưa đúng định dạng.').max(254),
    password: z
      .string()
      .min(8, 'Mật khẩu cần ít nhất 8 ký tự.')
      .max(256, 'Mật khẩu tối đa 256 ký tự.'),
    passwordConfirmation: z.string(),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ['passwordConfirmation'],
    message: 'Hai mật khẩu chưa khớp.',
  });
export type RegistrationValues = z.infer<typeof registrationSchema>;
export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.').max(254),
});
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự.').max(256),
    passwordConfirmation: z.string(),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    path: ['passwordConfirmation'],
    message: 'Hai mật khẩu chưa khớp.',
  });
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
