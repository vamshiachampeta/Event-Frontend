
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import leadsRouter from "./leads";
import dashboardRouter from "./dashboard";

dotenv.config();

const app = express();

// Allowed frontend origins
const allowedOrigins: string[] = [
  "http://localhost:3000",
  "http://localhost:5173",
  'event-backend-steel.vercel.app',
  process.env.FRONTEND_URL,
].filter((origin): origin is string => Boolean(origin));

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "x-admin-secret"],
  })
);

// Middleware
app.use(express.json());

// Root endpoint
app.get("/", (req, res) => {
  res.send("Prowider Backend is Working Successfully!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Prowider backend is running!",
    timestamp: new Date().toISOString(),
  });
});

// Customer enquiry API
app.use("/api/leads", leadsRouter);

// Provider dashboard API
app.use("/api", dashboardRouter);

// Socket.IO: local development only
if (process.env.VERCEL !== "1") {
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });

  app.locals.io = io;

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  const PORT = Number(process.env.PORT) || 4000;

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Prowider backend running on port ${PORT}`);
  });
}

// Export Express app for Vercel
export default app;
