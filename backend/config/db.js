const mongoose = require('mongoose');
const dns = require('dns');

const connectDB = async () => {
  try {
    // Use public DNS servers so mongodb+srv:// SRV lookups succeed reliably on Windows/restricted networks
    dns.setServers(['8.8.8.8', '1.1.1.1']);

    const mongoUri =
      process.env.DATABASE_URL ||
      process.env.MONGO_URI ||
      'mongodb://127.0.0.1:27017/campus_event_db';

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
