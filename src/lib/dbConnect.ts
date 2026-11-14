import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI as string || "mongodb://localhost:27017/digital-reading-platform-test";
const USE_FALLBACK = process.env.USE_FALLBACK_DB === "true" || process.env.USE_FALLBACK === "true";

if (!MONGODB_URI && !USE_FALLBACK) {
  throw new Error(
    "Please define the MONGODB_URI environment variable inside .env.local"
  );
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isFallback: boolean;
}

// Extend the global object to cache the connection
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache;
}

let cached: MongooseCache = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null, isFallback: false };
}

/**
 * Reuse MongoDB connection across hot reloads in development.
 */
async function dbConnect(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (USE_FALLBACK) {
    console.log('[DB] Using fallback mode (in-memory database)');
    cached.isFallback = true;
    return mongoose as any; // Return mongoose for compatibility
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000, // 5 second timeout
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts);
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error("MongoDB connection failed:", e);
    throw e;
  }

  return cached.conn;
}

export { USE_FALLBACK };
export default dbConnect;
