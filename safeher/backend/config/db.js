const mongoose = require("mongoose");

/**
 * Establishes the MongoDB connection used by the SafeHer backend.
 *
 * Design note:
 * The application records database connection failures and allows the HTTP
 * server to continue initialization. This keeps non-persistent endpoints
 * available while clearly reporting that database-backed features require
 * valid MongoDB configuration.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    console.error(
      "SafeHer backend is running without a database connection. " +
        "Check your MONGO_URI and MongoDB/Atlas configuration."
    );
  }
};

module.exports = connectDB;

