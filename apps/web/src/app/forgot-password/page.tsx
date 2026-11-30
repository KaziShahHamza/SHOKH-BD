// Forgot Password page (/forgot-password) requesting a 30-minute reset email.
// Uses non-enumerating confirmation feedback matching API security behavior.

'use client';

import { forgotPasswordSchema } from '@shokh/shared';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { api, ApiError } from '@/lib/api';

// --- Page ---

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Enter a valid email address.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.post<{ message: string }>(
        '/auth/forgot-password',
        parsed.data,
      );
      setStatusMessage(
        data.message ||
          'If an account exists for that email, a password reset link has been sent.',
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to process request. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="PASSWORD RECOVERY"
      title="Forgot Password"
      subtitle="Enter your account email and we will send a 30-minute password reset link."
      footer={
        <Link
          href="/login"
          className="font-medium text-text-primary underline hover:text-accent-gold"
        >
          ← Back to Sign In
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Email Address *
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-3.5 py-2.5 text-xs font-medium text-semantic-danger"
          >
            {errorMessage}
          </div>
        )}

        {statusMessage && (
          <div className="rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-3.5 py-2.5 text-xs font-medium text-semantic-success">
            {statusMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:opacity-60"
        >
          {isSubmitting ? 'Sending Link...' : 'Send Reset Link →'}
        </button>
      </form>
    </AuthCard>
  );
}
