// Email provider factory selecting console, Gmail SMTP, or Resend driver.
// Exports a singleton emailProvider instance for NotificationService.

import { env } from '../../config/env';
import { ConsoleEmailProvider } from './console-email.provider';
import type { IEmailProvider } from './email.provider.interface';
import { ResendEmailProvider } from './resend-email.provider';
import { SmtpEmailProvider } from './smtp-email.provider';

export * from './console-email.provider';
export * from './email.provider.interface';
export * from './email.templates';
export * from './resend-email.provider';
export * from './smtp-email.provider';

function createEmailProvider(): IEmailProvider {
  if (env.EMAIL_PROVIDER === 'smtp') {
    return new SmtpEmailProvider();
  }
  if (env.EMAIL_PROVIDER === 'resend') {
    return new ResendEmailProvider();
  }
  return new ConsoleEmailProvider();
}

export const emailProvider: IEmailProvider = createEmailProvider();
