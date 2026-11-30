// Shared centered Minimal Luxe card wrapper for SHOKH auth pages.
// Used by /login, /signup, /forgot-password, and /reset-password.

import type { ReactNode } from 'react';

// --- Props ---

interface AuthCardProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

// --- Component ---

export function AuthCard({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthCardProps) {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 lg:py-16">
      <div className="rounded-xs border border-border-subtle bg-bg-card p-6 sm:p-8">
        <p className="font-mono text-[10px] font-medium uppercase tracking-widest text-text-muted">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-medium tracking-[-0.4px] text-text-primary">
          {title}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
          {subtitle}
        </p>

        <div className="mt-6">{children}</div>

        {footer && (
          <div className="mt-6 border-t border-border-subtle pt-5 text-center text-xs text-text-secondary">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
