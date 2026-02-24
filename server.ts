import express from "express";
import { createServer as createViteServer } from "vite";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route to fetch TikTok video info
  app.post("/api/fetch-tiktok", async (req, res) => {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // Using tikwm.com public API for TikTok downloading
      const response = await axios.get(`https://www.tikwm.com/api/`, {
        params: { url: url, hd: 1 }
      });

      if (response.data && response.data.code === 0) {
        const data = response.data.data;
        res.json({
          title: data.title,
          cover: data.cover,
          video_url: data.play, // No watermark video
          hd_video_url: data.hdplay, // HD No watermark video
          music_url: data.music,
          author: data.author,
          stats: data.stats
        });
      } else {
        res.status(400).json({ error: response.data.msg || "Failed to fetch video data" });
      }
    } catch (error: any) {
      console.error("Error fetching TikTok data:", error.message);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
