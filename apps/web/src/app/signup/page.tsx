// Customer registration page (/signup).
// Validates name, email, optional BD phone, and password via signupSchema.

'use client';

import { signupSchema, type User } from '@shokh/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { AuthCard } from '@/components/auth/AuthCard';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { useAuth } from '@/context/AuthContext';
import { api, ApiError } from '@/lib/api';

// --- Page ---

export default function SignupPage() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    const parsed = signupSchema.safeParse({
      name,
      email,
      phone: phone.trim() || undefined,
      password,
    });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Please check your signup details.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.post<{ user: User }>('/auth/signup', parsed.data);
      setUser(data.user);
      router.push('/account/orders');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to create account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="NEW ACCOUNT"
      title="Create Account"
      subtitle="Save your Bangladesh delivery addresses and track every COD order in one place."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-medium text-text-primary underline hover:text-accent-gold"
          >
            Sign In
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Full Name *
          </label>
          <input
            id="signup-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tanvir Ahmed"
            className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Email Address *
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tanvir@example.com"
            className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-phone"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Bangladesh Phone (Optional)
          </label>
          <input
            id="signup-phone"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01712345678"
            className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary placeholder:text-text-muted focus:border-border-focus focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Password (min 8 characters) *
          </label>
          <input
            id="signup-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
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
          {isSubmitting ? 'Creating Account...' : 'Create Account →'}
        </button>
      </form>

      <GoogleSignInButton
        text="signup_with"
        onSuccess={(signedUpUser) => {
          setUser(signedUpUser);
          router.push('/account/orders');
        }}
        onError={setErrorMessage}
      />
    </AuthCard>
  );
}
