import express from "express";
import path from "path";
import dotenv from "dotenv";

// Import Clean Architecture components
import { StaticAstroTarotRepository } from "./src/core/adapters/repositories/StaticAstroTarotRepository";
import { GetTarotCardsUseCase } from "./src/core/usecases/GetTarotCardsUseCase";
import { GetZodiacSignsUseCase } from "./src/core/usecases/GetZodiacSignsUseCase";
import { GetAstrologyHousesUseCase } from "./src/core/usecases/GetAstrologyHousesUseCase";
import { DrawTarotCardUseCase } from "./src/core/usecases/DrawTarotCardUseCase";
import { AstroTarotController } from "./src/core/adapters/controllers/AstroTarotController";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Clean Architecture layers (Inward dependencies)
const repository = new StaticAstroTarotRepository();

const getTarotCardsUseCase = new GetTarotCardsUseCase(repository);
const getZodiacSignsUseCase = new GetZodiacSignsUseCase(repository);
const getAstrologyHousesUseCase = new GetAstrologyHousesUseCase(repository);
const drawTarotCardUseCase = new DrawTarotCardUseCase(repository);

const controller = new AstroTarotController(
  getTarotCardsUseCase,
  getZodiacSignsUseCase,
  getAstrologyHousesUseCase,
  drawTarotCardUseCase
);

// ==========================================
// Charts & Cards API Endpoints (Outer Delivery/Framework Layer)
// ==========================================

// Get all Tarot card meanings and associations
app.get("/api/tarot/cards", async (req, res) => {
  await controller.getTarotCards(req, res);
});

// Perform a single active tarot card draw (supports sending a protective query question)
app.post("/api/tarot/draw", async (req, res) => {
  await controller.drawTarotCard(req, res);
});
app.get("/api/tarot/draw", async (req, res) => {
  await controller.drawTarotCard(req, res);
});

// Get all 12 Zodiac Sign profiles
app.get("/api/astrology/signs", async (req, res) => {
  await controller.getZodiacSigns(req, res);
});

// Get all 12 Astrology House structures
app.get("/api/astrology/houses", async (req, res) => {
  await controller.getAstrologyHouses(req, res);
});

// ==========================================
// Vite single-page static file and development servers
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode: inject Vite middleware
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("[Astro WebServer] Loaded dynamic Vite middleware.");
  } else {
    // Production Mode: serve pre-bundled static dist directory
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("[Astro WebServer] Loaded production static serving.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Astro WebServer Framework] Server listening at http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((error) => {
    console.error("Critical: Failed to boot express container:", error);
  });
}

export default app;
