// Nodemailer SMTP implementation of IEmailProvider for Gmail / custom SMTP.
// Uses TLS on port 465 or STARTTLS on port 587 with configured credentials.

import nodemailer from 'nodemailer';
import { env } from '../../config/env';
import type { EmailMessage, IEmailProvider } from './email.provider.interface';

export class SmtpEmailProvider implements IEmailProvider {
  private readonly transporter = nodemailer.createTransport({
    host: env.SMTP_HOST ?? 'smtp.gmail.com',
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth:
      env.SMTP_USER && env.SMTP_PASS
        ? { user: env.SMTP_USER, pass: env.SMTP_PASS }
        : undefined,
  });

  async send(message: EmailMessage): Promise<void> {
    await this.transporter.sendMail({
      from: env.EMAIL_FROM,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
  }
}
