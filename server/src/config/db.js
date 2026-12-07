import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

mongoose.set('strictQuery', true);

let connected = false;
let listening = false;

export async function connectDb() {
  if (connected) return mongoose.connection;
  if (listening) return connectOnce();
  listening = true;
  mongoose.connection.on('connected', () => {
    connected = true;
    logger.info('MongoDB connected');
  });
  mongoose.connection.on('disconnected', () => {
    connected = false;
    logger.warn('MongoDB disconnected');
  });
  mongoose.connection.on('error', (err) => {
    logger.error({ err }, 'MongoDB connection error');
  });
  return connectOnce();
}

async function connectOnce() {
  await mongoose.connect(env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 10,
  });
  return mongoose.connection;
}

export function dbStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return states[mongoose.connection.readyState] || 'unknown';
}

export async function disconnectDb() {
  await mongoose.disconnect();
  connected = false;
}
