// Provider-agnostic email interface for transactional SHOKH notifications.
// Allows swapping Gmail SMTP, Resend, or console drivers without service changes.

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface IEmailProvider {
  send(message: EmailMessage): Promise<void>;
}
