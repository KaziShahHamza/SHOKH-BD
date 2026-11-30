/**
 * Local development and standalone HTTP server entrypoint for SHOKH API.
 * Binds the Express app to the configured port.
 */

import { app } from './app';
import { env } from './config/env';

/**
 * Starts the HTTP server on the configured port.
 */
function startServer() {
  app.listen(env.PORT, () => {
    console.log(`[shokh-api] listening on http://localhost:${env.PORT}`);
  });
}

startServer();
