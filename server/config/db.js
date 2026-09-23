const mongoose = require('mongoose');

let mongoServer;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai_lost_found';

  try {
    // Attempt standard connection first with short 3s timeout
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
      autoIndex: true,
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (error) {
    console.warn(`[Standard MongoDB Connection Unreachable (${error.message}) -> Starting Embedded MongoDB Server...]`);

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      mongoServer = await MongoMemoryServer.create({
        instance: { dbName: 'ai_lost_found' },
      });
      const memoryUri = mongoServer.getUri();

      const conn = await mongoose.connect(memoryUri, { autoIndex: true });
      console.log(`[Embedded MongoMemoryServer Running Cleanly]: ${memoryUri}`);
    } catch (memErr) {
      console.error(`[Embedded MongoDB Server Startup Failed]:`, memErr.message);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
