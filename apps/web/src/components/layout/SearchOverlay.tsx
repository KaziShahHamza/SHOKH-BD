// Expandable Minimal Luxe search bar overlay triggered from the Navbar.
// Navigates to /shop?search=<query> on submit and closes on Escape.

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';

// --- Props ---

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

// --- Component ---

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 60);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    onClose();
    if (trimmed) {
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/shop');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden border-b border-border-subtle bg-bg-card"
        >
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-container items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"
          >
            <Search
              className="h-4 w-4 shrink-0 text-text-secondary"
              strokeWidth={1.6}
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search watches, glasses, t-shirts, gifts..."
              aria-label="Search products"
              className="h-9 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xs bg-accent-primary px-4 py-1.5 text-xs font-medium text-text-inverse transition-colors hover:bg-accent-primaryHover"
            >
              Search
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="flex h-8 w-8 items-center justify-center rounded-xs text-text-secondary hover:bg-bg-surface hover:text-text-primary"
            >
              <X className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
