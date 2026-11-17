import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu.'),
});

export const registerSchema = z
  .object({
    email: z.string().trim().email('Email chưa đúng định dạng.'),
    password: z.string().min(8, 'Mật khẩu cần tối thiểu 8 ký tự.'),
    confirmation: z.string().min(1, 'Vui lòng nhập lại mật khẩu.'),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'Mật khẩu nhập lại chưa khớp.',
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.'),
});

export const passwordResetSchema = z
  .object({
    password: z.string().min(8, 'Mật khẩu cần tối thiểu 8 ký tự.'),
    confirmation: z.string().min(1, 'Vui lòng nhập lại mật khẩu.'),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'Mật khẩu nhập lại chưa khớp.',
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type PasswordResetFormValues = z.infer<typeof passwordResetSchema>;
