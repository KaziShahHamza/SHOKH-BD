// Express router for incoming third-party courier webhooks (Steadfast).
// Mounted under /api/webhooks with Bearer token verification inside CourierService.

import { Router } from 'express';
import { steadfastWebhookHandler } from '../controllers/courier.controller';

// --- Webhook Router ---

export function createWebhookRouter(): Router {
  const router = Router();
  router.post('/steadfast', steadfastWebhookHandler);
  return router;
}
