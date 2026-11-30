// Root Next.js route transition template applying subtle Minimal Luxe motion.
// Animates page entrances cleanly while respecting prefers-reduced-motion.

'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

// --- Template ---

export default function RootTemplate({ children }: { children: ReactNode }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
