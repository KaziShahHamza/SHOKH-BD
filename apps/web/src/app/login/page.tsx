// Customer and Admin Sign In page (/login).
// Validates credentials via loginSchema, updates AuthContext, and safely redirects.

'use client';

import { loginSchema, type User } from '@shokh/shared';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { api, ApiError } from '@/lib/api';

// --- Safe Redirect Helper ---

function getSafeNextPath(rawNext: string | null): string | null {
  if (!rawNext) {
    return null;
  }
  if (!rawNext.startsWith('/') || rawNext.startsWith('//')) {
    return null;
  }
  return rawNext;
}

// --- Inner Form ---

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const completeSignIn = (loggedInUser: User) => {
    setUser(loggedInUser);
    const nextPath = getSafeNextPath(searchParams.get('next'));
    if (nextPath) {
      router.push(nextPath);
    } else if (loggedInUser.role === 'ADMIN') {
      router.push('/admin');
    } else {
      router.push('/account/orders');
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Please check your credentials.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.post<{ user: User }>('/auth/login', parsed.data);
      completeSignIn(data.user);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to sign in. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="SEVEN WEAR ACCOUNT"
      title="Sign In"
      subtitle="Access your saved Bangladesh addresses, order history, and live parcel tracking."
      footer={
        <div className="space-y-2">
          <p>
            New to SEVEN WEAR?{' '}
            <Link
              href="/signup"
              className="font-medium text-text-primary underline hover:text-accent-gold"
            >
              Create Account
            </Link>
          </p>
          <p>
            <Link
              href="/track-order"
              className="text-text-secondary hover:text-text-primary"
            >
              Track a Guest Order →
            </Link>
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Email Address *
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-text-secondary"
            >
              Password *
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] text-text-secondary underline hover:text-text-primary"
            >
              Forgot Password?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex h-11 w-full items-center justify-center rounded-xs bg-accent-primary text-sm font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover disabled:opacity-60"
        >
          {isSubmitting ? 'Signing In...' : 'Sign In →'}
        </button>
      </form>

      <GoogleSignInButton
        text="continue_with"
        onSuccess={completeSignIn}
        onError={setErrorMessage}
      />
    </AuthCard>
  );
}

// --- Page ---

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-xs text-text-muted">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
