// Resend REST API implementation of IEmailProvider using native fetch.
// Keeps serverless cold starts lean with zero external Resend SDK dependency.

import { env } from '../../config/env';
import type { EmailMessage, IEmailProvider } from './email.provider.interface';

export class ResendEmailProvider implements IEmailProvider {
  async send(message: EmailMessage): Promise<void> {
    if (!env.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY is required when EMAIL_PROVIDER=resend');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [message.to],
        subject: message.subject,
        html: message.html,
        ...(message.text ? { text: message.text } : {}),
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Resend API error (${response.status}): ${body}`);
    }
  }
}
