import mongoose from 'mongoose';

const MONGO_PLACEHOLDER = 'your_mongodb_connection_string';

export function isMongoConfigured() {
  const uri = process.env.MONGO_URI?.trim();
  return Boolean(uri && uri !== MONGO_PLACEHOLDER);
}

export async function connectDB() {
  if (!isMongoConfigured()) {
    console.warn(
      '[DB] MONGO_URI is not configured yet. Skipping MongoDB connection until credentials are added to server/.env.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[DB] MongoDB connection failed: ${error.message}`);
    return false;
  }
}

export function getMongoStatus() {
  if (!isMongoConfigured()) {
    return 'not_configured';
  }

  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  return stateMap[mongoose.connection.readyState] || 'unknown';
}

