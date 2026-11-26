const mongoose = require('mongoose');

let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mahitsetu';

  if (!process.env.MONGO_URI) {
    console.warn('\n⚠️  [Database Notice] MONGO_URI is not set in backend/.env.');
    console.warn('👉  Attempting local MongoDB connection at: mongodb://127.0.0.1:27017/mahitsetu');
    console.warn('👉  To use MongoDB Atlas, paste your connection string into backend/.env (e.g. MONGO_URI=mongodb+srv://...)\n');
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500,
      autoIndex: process.env.NODE_ENV !== 'production',
    });
    cachedConnection = conn;
    console.log(`✅ [Database] MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`⚠️ [Database Warning] Could not connect to MongoDB (${mongoUri}): ${error.message}`);
    console.log('⚡ [Offline / Demo Mode Active] Portal is serving in-memory accounts & sample records.');
    console.log('👉 [Optional] To use MongoDB Atlas, configure MONGO_URI in backend/.env with your cluster string.\n');
    return null;
  }
};

module.exports = connectDB;
