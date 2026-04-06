import "dotenv/config";
import express from "express";
import cors from "cors";
import ticketRoutes   from "./routes/tickets.js";
import employeeRoutes from "./routes/employees.js";
import analyticsRoutes from "./routes/analytics.js";
import { getDb } from "./db.js";

const app  = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/tickets",   ticketRoutes);
app.use("/employees", employeeRoutes);
app.use("/analytics", analyticsRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    api_key_set: !!process.env.ANTHROPIC_API_KEY,
    node_version: process.version,
  });
});

app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || "Internal server error" });
});

// Init DB first, then start server
getDb().then(() => {
  app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║   TicketMind Backend — Node.js         ║
║   http://localhost:${PORT}                 ║
║   API Key: ${process.env.ANTHROPIC_API_KEY ? "✅ Set" : "❌ Missing — set in .env"}          ║
╚════════════════════════════════════════╝
    `);
  });
}).catch(err => {
  console.error("Failed to initialize database:", err);
  process.exit(1);
});
