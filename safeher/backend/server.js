/**
 * Main application entry point for the SafeHer backend.
 * This file initializes environment configuration, database connectivity,
 * middleware, API routes, error handling and Socket.IO communication.
 */
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const http = require("http");
const dns = require("dns");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/errorMiddleware");
const Location = require("./models/Location");

dotenv.config();

// Some Windows/network setups refuse SRV lookups via the default resolver.
// Atlas uses SRV records, so force reliable public DNS unless overridden.
if (!process.env.DNS_SERVERS) {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

connectDB();

const app = express();

// Allows the configured frontend origin together with common local Vite ports.
const allowedOrigins = new Set(
  [
    process.env.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
  ].filter(Boolean)
);

const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser clients (no Origin header) and whitelisted browser origins
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic health-check endpoint used to confirm API availability.
app.get("/", (req, res) => {
  res.json({ success: true, message: "SafeHer API running" });
});

// Application route registration.
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/location", require("./routes/locationRoutes"));
app.use("/api/contacts", require("./routes/contactRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));
app.use("/api/resources", require("./routes/resourcesRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/alerts", require("./routes/alertRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/history", require("./routes/historyRoutes"));
app.use("/api/emergency", require("./routes/emergencyRoutes"));
app.use("/api/sos", require("./routes/sosRoutes"));
app.use("/api/map", require("./routes/mapRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Fallback handler for undefined routes.
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Global error handler must remain the last application middleware.
app.use(errorHandler);

// Creates the HTTP server and binds Socket.IO to the same server instance.
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: Array.from(allowedOrigins),
    credentials: true,
  },
});

/**
 * Handles real-time location events exchanged through Socket.IO.
 * The backend persists the latest coordinates and broadcasts updates
 * to connected clients.
 */
io.on("connection", (socket) => {
  socket.on("sendLocation", async (payload) => {
    const { userId, latitude, longitude } = payload || {};
    if (typeof latitude !== "number" || typeof longitude !== "number" || !userId) return;

    try {
      await Location.findOneAndUpdate(
        { userId },
        { userId, latitude, longitude, updatedAt: new Date() },
        { new: true, upsert: true }
      );
      io.emit("receiveLocation", { userId, latitude, longitude, updatedAt: new Date() });
    } catch (err) {
      socket.emit("error", { message: "Failed to save location" });
    }
  });
});

const DEFAULT_PORT = 5002;
const configuredPort = Number(process.env.PORT) || DEFAULT_PORT;
const isPortExplicitlyConfigured = Boolean(process.env.PORT);

function startServer(port) {
  server
    .listen(port, () => {
      console.log(`🚀 SafeHer backend is running on http://localhost:${port}`);
      console.log(`🔌 Socket.IO enabled for real-time location updates`);
      console.log(`📡 API health check available at http://localhost:${port}/`);
    })
    .once("error", (err) => {
      if (err.code === "EADDRINUSE") {
        if (isPortExplicitlyConfigured) {
          console.error(
            `Port ${port} is already in use. Change PORT in your .env or stop the process using this port.`
          );
          process.exit(1);
        }

        const fallbackPort = port + 1;
        console.warn(`Port ${port} is busy. Retrying on port ${fallbackPort}...`);
        startServer(fallbackPort);
        return;
      }

      throw err;
    });
}

startServer(configuredPort);
