// Reusable Minimal Luxe Framer Motion primitives (150ms-250ms, ease-out).
// Respects prefers-reduced-motion for accessibility.

'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

// --- Section Scroll Reveal ---

export function LuxeReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.24, delay, ease: LUXE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// --- Staggered Grid Container & Item ---

export function LuxeStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.05 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LuxeStaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.22, ease: LUXE_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
