import express from "express";
import cors from "cors";
import { config } from "./config";
import { authRouter } from "./routes/auth";
import { importRouter } from "./routes/import";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(
  cors({
    origin: config.corsOrigin.split(",").map((o) => o.trim()),
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    aiConfigured: Boolean(config.openaiApiKey),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/import", importRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`GrowEasy CSV Importer API running on port ${config.port}`);
  console.log(`AI configured: ${Boolean(config.openaiApiKey)}`);
});

export default app;
