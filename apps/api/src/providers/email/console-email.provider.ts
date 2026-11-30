// Console-backed IEmailProvider used in local development and automated tests.
// Logs outgoing email metadata without performing network SMTP/HTTP calls.

import type { EmailMessage, IEmailProvider } from './email.provider.interface';

export class ConsoleEmailProvider implements IEmailProvider {
  async send(message: EmailMessage): Promise<void> {
    console.info(
      `[shokh-email:console] to=${message.to} subject="${message.subject}"`,
    );
  }
}
