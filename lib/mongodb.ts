import mongoose, { Mongoose } from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections from growing exponentially
 * during API Route usage.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

// Extend NodeJS.Global to include mongoose property
declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose ?? { conn: null, promise: null };

if (!cached) {
  cached = (global as typeof globalThis).mongoose = {
    conn: null,
    promise: null,
  };
}

/**
 * Get or establish a cached Mongoose connection to the configured MongoDB URI.
 *
 * Reuses an existing cached connection when available; otherwise establishes a new connection and caches it for subsequent calls.
 *
 * @returns The established Mongoose connection
 */
async function connectDB() {
  // If a connection is already cached, use it
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection promise doesn't exist, create one
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI!, opts);
  }
  // Wait for the connection promise to resolve and cache the connection
  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectDB;