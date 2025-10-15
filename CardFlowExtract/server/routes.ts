import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { parsePDF } from "./pdf-parser";
import { parseResponseSchema } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/parse", upload.single("statement"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "No file uploaded",
        });
      }

      const parsedData = await parsePDF(req.file.buffer);

      const response = parseResponseSchema.parse({
        success: true,
        data: parsedData,
      });

      res.json(response);
    } catch (error) {
      console.error("Error parsing PDF:", error);
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to parse PDF",
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
