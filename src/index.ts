import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";

import { scrapeWebsite } from "./scraper";
import { ScrapeRequest, ScrapeError } from "./types";

dotenv.config();

// ─────────────────────────────
// CONFIG
// ─────────────────────────────

const PORT = Number(process.env.PORT ?? 3000);

const app = express();

// ─────────────────────────────
// MIDDLEWARE
// ─────────────────────────────

app.use(express.json({ limit: "1mb" }));

// Request logger (production-safe)
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      method: req.method,
      path: req.path,
    })
  );
  next();
});

// ─────────────────────────────
// HEALTH CHECK
// ─────────────────────────────

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    service: "web-scraper",
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────
// CORE SCRAPE HANDLER (shared logic)
// ─────────────────────────────

async function handleScrape(url: string, res: Response) {
  try {
    const result = await scrapeWebsite(url);
    return res.status(200).json(result);
  } catch (err) {
    const error: ScrapeError = {
      error: "Scraping failed",
      url,
      details: (err as Error).message,
    };

    console.error("Scrape error:", error);
    return res.status(500).json(error);
  }
}

// ─────────────────────────────
// POST /scrape
// ─────────────────────────────

app.post("/scrape", async (req: Request, res: Response) => {
  const { url } = req.body as ScrapeRequest;

  if (typeof url !== "string" || !url.trim()) {
    return res.status(400).json({
      error: "Invalid request: `url` is required",
    } satisfies ScrapeError);
  }

  await handleScrape(url, res);
});

// ─────────────────────────────
// GET /scrape
// ─────────────────────────────

app.get("/scrape", async (req: Request, res: Response) => {
  const url = req.query.url;

  if (typeof url !== "string") {
    return res.status(400).json({
      error: "Missing `url` query parameter",
    } satisfies ScrapeError);
  }

  await handleScrape(url, res);
});

// ─────────────────────────────
// 404 HANDLER
// ─────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: "Route not found",
  });
});

// ─────────────────────────────
// GLOBAL ERROR HANDLER
// ─────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);

  res.status(500).json({
    error: "Internal server error",
    details: err.message,
  });
});

// ─────────────────────────────
// START SERVER
// ─────────────────────────────

app.listen(PORT, () => {
  console.log(`🚀 Scraper API running on http://localhost:${PORT}`);
  console.log(`   GET  /health`);
  console.log(`   GET  /scrape?url=https://example.com`);
  console.log(`   POST /scrape { url }`);
});