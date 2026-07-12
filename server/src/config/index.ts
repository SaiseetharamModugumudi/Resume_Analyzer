import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiModel: process.env.OPENAI_MODEL || "gpt-4o-mini",
  batchSize: parseInt(process.env.BATCH_SIZE || "15", 10),
  maxRetries: parseInt(process.env.MAX_RETRIES || "3", 10),
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
};
