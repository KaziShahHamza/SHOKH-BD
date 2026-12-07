// Reset Password page (/reset-password) reading ?token= from URL.
// Validates new password via resetPasswordSchema and updates via POST /auth/reset-password.

'use client';

import { resetPasswordSchema } from '@shokh/shared';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { api, ApiError } from '@/lib/api';

// --- Inner Form ---

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    const parsed = resetPasswordSchema.safeParse({ token, password });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Invalid or missing reset token.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.post<{ message: string }>(
        '/auth/reset-password',
        parsed.data,
      );
      setStatusMessage(data.message || 'Password updated successfully.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to reset password. Request a new link.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="PASSWORD RECOVERY"
      title="Set New Password"
      subtitle="Choose a strong password (at least 8 characters) for your SEVEN WEAR account."
      footer={
        <Link
          href="/login"
          className="font-medium text-text-primary underline hover:text-accent-gold"
        >
          ← Back to Sign In
        </Link>
      }
    >
      {!token ? (
        <div className="space-y-4">
          <p className="rounded-xs border border-semantic-danger/30 bg-semantic-dangerBg px-3.5 py-2.5 text-xs font-medium text-semantic-danger">
            Reset token is missing or invalid. Please request a new reset link.
          </p>
          <Link
            href="/forgot-password"
            className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse"
          >
            Request New Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1.5 block text-xs font-medium text-text-secondary"
            >
              New Password *
            </label>
            <input
              id="reset-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary focus:border-border-focus focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="reset-confirm"
              className="mb-1.5 block text-xs font-medium text-text-secondary"
            >
              Confirm New Password *
            </label>
            <input
              id="reset-confirm"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary focus:border-border-focus focus:outline-none"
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
            <div className="space-y-3 rounded-xs border border-[#BBF7D0] bg-semantic-successBg px-3.5 py-3 text-xs font-medium text-semantic-success">
              <p>{statusMessage}</p>
              <Link
                href="/login"
                className="inline-block font-semibold text-text-primary underline"
              >
                Sign In with New Password →
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || Boolean(statusMessage)}
            className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:opacity-60"
          >
            {isSubmitting ? 'Updating...' : 'Update Password →'}
          </button>
        </form>
      )}
    </AuthCard>
  );
}

// --- Page ---

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-xs text-text-muted">
          Loading reset form...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
