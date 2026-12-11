import mongoose from "mongoose";

let connectionPromise: Promise<typeof mongoose> | null = null;

export function connectDB(): Promise<typeof mongoose> {
  const databaseUrl = process.env.DB_URL;
  if (!databaseUrl) {
    return Promise.reject(new Error("DB_URL is not configured."));
  }

  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(databaseUrl)
      .then((connection) => {
        console.log("Connected to database");
        return connection;
      })
      .catch((error: unknown) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}
