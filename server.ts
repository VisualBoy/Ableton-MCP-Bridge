import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { abletonServer } from "./src/mcp-server.ts";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // MCP SSE Endpoint
  let transport: SSEServerTransport | null = null;

  app.get("/sse", async (req, res) => {
    transport = new SSEServerTransport("/messages", res);
    await abletonServer.connect(transport);
  });

  app.post("/messages", async (req, res) => {
    if (transport) {
      await transport.handlePostMessage(req, res);
    } else {
      res.status(400).send("No active SSE transport");
    }
  });

  // API Health
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", bridge: "Ableton MCP Bridge" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
