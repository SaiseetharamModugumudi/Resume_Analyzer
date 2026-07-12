import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { parseCsvBuffer } from "../services/csvParser";
import { createExtractor } from "../services/aiExtractor";
import { extractWithRules } from "../services/ruleBasedExtractor";
import { ImportRequestBody } from "../types/crm";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = [".csv", "text/csv", "application/vnd.ms-excel"];
    const isValid =
      file.originalname.toLowerCase().endsWith(".csv") ||
      allowed.includes(file.mimetype);
    if (isValid) cb(null, true);
    else cb(new Error("Only CSV files are allowed (max 5MB)"));
  },
});

export const importRouter = Router();

importRouter.post(
  "/upload",
  upload.single("file"),
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No CSV file provided" });
        return;
      }

      const parsed = parseCsvBuffer(req.file.buffer);

      res.json({
        success: true,
        filename: req.file.originalname,
        fileSize: req.file.size,
        headers: parsed.headers,
        rows: parsed.rows,
        totalRows: parsed.totalRows,
      });
    } catch (error) {
      next(error);
    }
  }
);

importRouter.post(
  "/process",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = req.body as ImportRequestBody;

      if (!body.headers || !Array.isArray(body.headers)) {
        res.status(400).json({ error: "headers array is required" });
        return;
      }

      if (!body.rows || !Array.isArray(body.rows) || body.rows.length === 0) {
        res.status(400).json({ error: "rows array is required and must not be empty" });
        return;
      }

      if (body.rows.length > 5000) {
        res.status(400).json({ error: "Maximum 5000 rows per import" });
        return;
      }

      const extractor = createExtractor();
      const result = extractor
        ? await extractor.extract(body.headers, body.rows)
        : extractWithRules(body.headers, body.rows);

      res.json({
        success: true,
        mode: extractor ? "ai" : "rules",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
);

importRouter.post(
  "/process-file",
  upload.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No CSV file provided" });
        return;
      }

      const parsed = parseCsvBuffer(req.file.buffer);

      const extractor = createExtractor();
      const result = extractor
        ? await extractor.extract(parsed.headers, parsed.rows)
        : extractWithRules(parsed.headers, parsed.rows);

      res.json({
        success: true,
        filename: req.file.originalname,
        mode: extractor ? "ai" : "rules",
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
);
