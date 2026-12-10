import nodemailer from 'nodemailer';
import { environment } from '../../config/environment.ts';
import { AppError } from '../../http/app-error.ts';

export function requireMailConfiguration() {
  if (!environment.mail)
    throw new AppError(
      503,
      'MAIL_UNAVAILABLE',
      'Chưa thể gửi email xác thực. Cậu thử lại sau nhé.',
    );
  return environment.mail;
}

export async function sendVerificationEmail(email: string, token: string) {
  await sendSecurityEmail(
    email,
    token,
    'Xác thực email Mầm Tri Thức',
    'verify-email',
    'Xác thực email',
  );
}

export async function sendPasswordResetEmail(email: string, token: string) {
  await sendSecurityEmail(
    email,
    token,
    'Đặt lại mật khẩu Mầm Tri Thức',
    'reset-password',
    'Đặt mật khẩu mới',
  );
}

async function sendSecurityEmail(
  email: string,
  token: string,
  subject: string,
  path: string,
  action: string,
) {
  const mail = requireMailConfiguration();
  const link = `${environment.webOrigin}/${path}?token=${token}`;
  const transport = nodemailer.createTransport({
    host: mail.host,
    port: mail.port,
    secure: mail.port === 465,
    requireTLS:
      mail.port !== 465 &&
      mail.host !== '127.0.0.1' &&
      mail.host !== 'localhost',
    auth: { user: mail.user, pass: mail.password },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
  });
  try {
    await transport.sendMail({
      from: mail.from,
      to: email,
      subject,
      text: `Mở liên kết để ${action.toLowerCase()} trong 30 phút:\n${link}\nNếu cậu không yêu cầu, hãy bỏ qua email này.`,
      html: `<p>Mở liên kết để ${action.toLowerCase()} trong 30 phút:</p><p><a href="${link}">${action}</a></p><p>Nếu cậu không yêu cầu, hãy bỏ qua email này.</p>`,
    });
  } catch {
    throw new AppError(
      503,
      'MAIL_UNAVAILABLE',
      'Chưa thể gửi email xác thực. Cậu thử lại sau nhé.',
    );
  } finally {
    transport.close();
  }
}
