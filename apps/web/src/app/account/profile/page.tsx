// Customer Profile & Password page (/account/profile) inside AccountShell.
// Updates name and BD phone via PATCH /auth/me with updateProfileSchema.

'use client';

import { updateProfileSchema, type User } from '@shokh/shared';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { AccountShell } from '@/components/account/AccountShell';
import { useAuth } from '@/context/AuthContext';
import { api, ApiError } from '@/lib/api';

// --- Page ---

export default function AccountProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setPhone(user.phone ?? '');
    }
  }, [user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const parsed = updateProfileSchema.safeParse({
      name: name.trim(),
      phone: phone.trim() || undefined,
    });
    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? 'Please check profile fields.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await api.patch<{ user: User }>('/auth/me', parsed.data);
      setUser(data.user);
      setStatusMessage('Profile updated successfully.');
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Unable to update profile.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AccountShell title="Profile & Password">
      <div className="max-w-lg space-y-6">
        <form
          onSubmit={handleSubmit}
          className="rounded-xs border border-border-subtle bg-bg-card p-6"
        >
          <h2 className="text-base font-medium text-text-primary">
            Personal Details
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-secondary">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email ?? ''}
                className="h-11 w-full rounded-xs border border-border-subtle bg-bg-surface px-3.5 text-sm text-text-muted"
              />
            </div>

            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-medium text-text-secondary"
              >
                Full Name *
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 text-sm text-text-primary focus:border-border-focus focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1.5 block text-xs font-medium text-text-secondary"
              >
                Bangladesh Phone (01XXXXXXXXX)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01712345678"
                className="h-11 w-full rounded-xs border border-border-strong bg-bg-card px-3.5 font-mono text-sm text-text-primary focus:border-border-focus focus:outline-none"
              />
            </div>
          </div>

          {errorMessage && (
            <p className="mt-4 text-xs font-medium text-semantic-danger">
              {errorMessage}
            </p>
          )}
          {statusMessage && (
            <p className="mt-4 text-xs font-medium text-semantic-success">
              {statusMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 h-11 rounded-xs bg-accent-primary px-6 text-sm font-medium text-text-inverse hover:bg-accent-primaryHover disabled:opacity-60"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="rounded-xs border border-border-subtle bg-bg-card p-6">
          <h2 className="text-base font-medium text-text-primary">Password</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Need to change your password? Request a secure 30-minute reset link
            to your email.
          </p>
          <Link
            href="/forgot-password"
            className="mt-4 inline-flex h-10 items-center justify-center rounded-xs border border-border-strong bg-bg-primary px-5 text-xs font-medium text-text-primary hover:bg-bg-surface"
          >
            Reset Password via Email →
          </Link>
        </div>
      </div>
    </AccountShell>
  );
}
