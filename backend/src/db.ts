import mongoose from 'mongoose';

// The connection string comes from the environment (backend/.env, never committed).
// Copy .env.example to .env and put your own MongoDB URI there.
export async function connect(uri = process.env.MONGODB_URI): Promise<typeof mongoose> {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env and fill it in.');
  }
  return mongoose.connect(uri);
}

export async function disconnect(): Promise<void> {
  await mongoose.disconnect();
}
