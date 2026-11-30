/**
 * Manages the MongoDB Atlas connection via Mongoose with connection caching
 * so both standalone Node and Vercel serverless invocations reuse the pool.
 */

import mongoose from 'mongoose';
import { env } from './env';

let connectionPromise: Promise<typeof mongoose> | null = null;

mongoose.set('strictQuery', true);

/**
 * Connects to MongoDB using the configured MONGODB_URI, reusing an active
 * connection or in-flight connection promise when available.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required to connect to MongoDB');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(env.MONGODB_URI, {
        dbName: env.MONGODB_DB_NAME,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .catch((error: unknown) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

/**
 * Gracefully closes the active MongoDB connection (used in tests and shutdown).
 */
export async function disconnectDatabase(): Promise<void> {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Returns true when Mongoose currently has an open MongoDB connection.
 */
export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
