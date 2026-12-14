import http from "node:http";
import express from "express";
import path from "path";
import cors from "cors";
import { serve } from "inngest/express";
import { ENV } from "./lib/env.js";
import { connectDB } from "./lib/db.js";
import { functions, inngest } from "./lib/inngest.js";
import { clerkMiddleware } from "@clerk/express";
import { initCollabSocket } from "./lib/collabSocket.js";
import chatRoutes from "./routes/chatRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import codeExecutionRoutes from "./routes/codeExecutionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import practiceRoutes from "./routes/practiceRoutes.js";
import aiInterviewRoutes from "./routes/aiInterviewRoutes.js";

const app = express();
const httpServer = http.createServer(app);
const Port = ENV.PORT;

const __dirname = path.resolve();

// Middleware
app.use(express.json({ limit: "1mb" }));
app.use(cors({ origin: ENV.CLIENT_URL, credentials: true }));
app.use(clerkMiddleware());

app.use("/api/inngest", serve({ client: inngest, functions }));
app.use("/api/chat", chatRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/code", codeExecutionRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/practice", practiceRoutes);
app.use("/api/ai-interview", aiInterviewRoutes);

app.head("/", (req, res) => {
  res.status(200).end();
});

app.get("/health", (req, res) => {
  res.status(200).json({ msg: "api is up and running" });
});

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

// Serve frontend in production
if (ENV.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("/{*any}", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

initCollabSocket(httpServer);

const startServer = async () => {
  try {
    await connectDB();
    httpServer.listen(Port, () => console.log("Server is running on port", Port));
  } catch (error) {
    console.error("Error starting the server", error.message);
  }
};

startServer();
