const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = typeof process.env.MONGO_URI === 'string' ? process.env.MONGO_URI.trim() : '';
  if (!mongoUri) {
    throw new Error('MONGO_URI is required. Set it to your MongoDB Atlas connection string.');
  }

  let connectionUrl;
  try {
    connectionUrl = new URL(mongoUri);
  } catch {
    throw new Error('MONGO_URI must be a valid MongoDB Atlas connection string.');
  }

  const hostname = connectionUrl.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !['mongodb:', 'mongodb+srv:'].includes(connectionUrl.protocol) ||
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname === '::1' ||
    /^127(?:\.\d{1,3}){3}$/.test(hostname)
  ) {
    throw new Error(
      'MONGO_URI in backend/.env points to a local MongoDB instance. Replace it with your MongoDB Atlas connection string.'
    );
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host} (db: ${mongoose.connection.name})`);
    return { mode: 'mongodb' };
  } catch (error) {
    const errorType = error.name ? ` (${error.name})` : '';
    throw new Error(
      `MongoDB connection failed${errorType}. Verify MONGO_URI, Atlas network access, and database credentials.`
    );
  }
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
