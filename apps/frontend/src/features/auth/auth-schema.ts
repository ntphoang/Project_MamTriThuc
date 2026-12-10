import { z } from 'zod';
export const loginSchema = z.object({
  email: z.string().trim().email('Email chưa đúng định dạng.').max(254),
  password: z.string().min(1, 'Cậu nhập mật khẩu nhé.').max(256),
});
export type LoginValues = z.infer<typeof loginSchema>;
