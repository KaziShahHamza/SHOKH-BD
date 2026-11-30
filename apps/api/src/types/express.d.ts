/**
 * Express Request type augmentation attaching authenticated user context.
 * Populated by requireAuth and optionalAuth middleware.
 */

import type { UserRole } from '@shokh/shared';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
    }
  }
}

export {};
