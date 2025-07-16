import express from "express";
import { createServer } from "http";
import authRoutes from "./auth";
import studentRoutes from "./student";
import teacherRoutes from "./teacher";
import parentRoutes from "./parent";
import shopRoutes from "./shop";
import userRoutes from "./users";
import aiRoutes from "./ai";

export function registerRoutes(app: express.Application) {
  const server = createServer(app);

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/student", studentRoutes);
  app.use("/api/teacher", teacherRoutes);
  app.use("/api/parent", parentRoutes);
  app.use("/api/shop", shopRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/ai", aiRoutes);

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return server;
} 