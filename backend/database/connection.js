
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";

// Load environment variables
dotenv.config({ path: "./.env" });

// Use Google DNS to resolve MongoDB Atlas SRV records
dns.setServers(["8.8.8.8"]);

/**
 * Establishes a connection to the MongoDB database.
 */
export const connection = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "HIREMATE",
    });

    console.log("✅ Connected to the database.");
  } catch (error) {
    console.error("❌ Database connection error:", error);
    process.exit(1);
  }
};
