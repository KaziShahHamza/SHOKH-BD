/**
 * Vercel serverless function entrypoint for the SHOKH Express API.
 * Re-exports the Express app instance as the default handler.
 */
import { app } from '../src/app';

export default app;
