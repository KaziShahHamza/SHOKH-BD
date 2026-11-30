// Reusable Google Identity Services button for SHOKH auth pages.
// Loads GIS script once, renders Google's button, and exchanges idToken via POST /auth/google.

'use client';

import type { User } from '@shokh/shared';
import { useEffect, useRef, useState } from 'react';
import { api, ApiError } from '@/lib/api';

// --- Global GIS Types ---

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdApi {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleIdApi;
      };
    };
  }
}

// --- Script Loader ---

const GIS_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let gisLoadPromise: Promise<void> | null = null;

function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is unavailable'));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${GIS_SCRIPT_SRC}"]`,
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load Google Sign-In script')),
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = GIS_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisLoadPromise = null;
      reject(new Error('Failed to load Google Sign-In script'));
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}

// --- Component ---

interface GoogleSignInButtonProps {
  text?: 'continue_with' | 'signin_with' | 'signup_with';
  onSuccess: (user: User) => void;
  onError: (message: string) => void;
}

export function GoogleSignInButton({
  text = 'continue_with',
  onSuccess,
  onError,
}: GoogleSignInButtonProps) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? '';
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [onSuccess, onError]);

  useEffect(() => {
    if (!clientId) {
      return;
    }

    let isCancelled = false;

    const initButton = async () => {
      try {
        await loadGoogleIdentityScript();
        if (isCancelled || !buttonContainerRef.current) {
          return;
        }
        const googleId = window.google?.accounts?.id;
        if (!googleId) {
          return;
        }

        googleId.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (!response.credential) {
              onErrorRef.current(
                'Google did not return a credential. Please try again.',
              );
              return;
            }
            setIsVerifying(true);
            try {
              const data = await api.post<{ user: User }>('/auth/google', {
                idToken: response.credential,
              });
              onSuccessRef.current(data.user);
            } catch (error) {
              if (error instanceof ApiError) {
                onErrorRef.current(error.message);
              } else {
                onErrorRef.current(
                  'Unable to sign in with Google. Please try again.',
                );
              }
            } finally {
              setIsVerifying(false);
            }
          },
        });

        const containerWidth = buttonContainerRef.current.offsetWidth;
        const clampedWidth = Math.min(
          400,
          Math.max(240, containerWidth || 360),
        );
        buttonContainerRef.current.innerHTML = '';
        googleId.renderButton(buttonContainerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text,
          shape: 'rectangular',
          width: clampedWidth,
        });
      } catch {
        // Ignore silent script load failures if user has ad/tracker blockers.
      }
    };

    void initButton();

    return () => {
      isCancelled = true;
    };
  }, [clientId, text]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="mt-5">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-border-subtle" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-text-muted">
          or
        </span>
        <div className="h-px flex-1 bg-border-subtle" />
      </div>

      <div
        ref={buttonContainerRef}
        className="flex min-h-[44px] w-full items-center justify-center"
        aria-label="Continue with Google"
      />

      {isVerifying && (
        <p className="mt-2 text-center text-xs text-text-secondary">
          Signing in with Google...
        </p>
      )}
    </div>
  );
}
