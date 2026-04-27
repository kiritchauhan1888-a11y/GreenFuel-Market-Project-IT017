import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import session from "express-session";
import { exec } from "child_process";
import { promisify } from "util";
const execAsync = promisify(exec);

import authRoutes from "./routes/authRoutes.js";
import materialsRoutes from "./routes/materials.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

// Use system DNS resolver (do not override with custom servers)

// MongoDB Connection
const connectDB = async () => {
  let mongoUri;
  try {
    if (mongoose.connection.readyState >= 1) return;
    
    // Option 1: Use full connection string if provided (MONGO_URI)
    if (process.env.MONGO_URI) {
      mongoUri = process.env.MONGO_URI;
      console.log("🔎 Using MONGO_URI connection string");
    } else {
      // Option 2: Construct from individual parts
      const mongoUrl = process.env.MONGO_URL;
      const mongoUsername = process.env.MONGO_USERNAME;
      const mongoPassword = process.env.MONGO_PASSWORD;
      const mongoDatabase = process.env.MONGO_DATABASE || "greenfuelmarket";
      
      // Validate required environment variables
      if (!mongoUrl || !mongoUsername || !mongoPassword) {
        console.error("❌ MongoDB configuration missing. Please check MONGO_URL, MONGO_USERNAME, and MONGO_PASSWORD in .env file");
        process.exit(1);
      }
      
      // Construct MongoDB connection URI
      mongoUri = `mongodb+srv://${mongoUsername}:${encodeURIComponent(mongoPassword)}@${mongoUrl}/${mongoDatabase}?retryWrites=true&w=majority`;
      console.log("🔎 Constructed connection string from environment variables");
    }
    
    // Log connection string (mask password for security)
    const maskedUri = mongoUri.replace(/:([^:@]+)@/, ':****@');
    console.log("🔗 Connection string:", maskedUri);
    console.log("🔎 Attempting MongoDB connection...");

    // Allow overriding SRV behavior via environment for networks that block SRV
    if (process.env.MONGO_DIRECT_URI) {
      mongoUri = process.env.MONGO_DIRECT_URI;
      console.log("🔁 Using MONGO_DIRECT_URI from environment (direct connection)");
    } else if (process.env.MONGO_HOSTS) {
      // MONGO_HOSTS expected as comma-separated host[:port]
      const hostsEnv = process.env.MONGO_HOSTS.split(",").map(s => s.trim()).filter(Boolean);
      if (hostsEnv.length > 0) {
        const user = process.env.MONGO_USERNAME || "";
        const pass = process.env.MONGO_PASSWORD || "";
        const db = process.env.MONGO_DATABASE || "greenfuelmarket";
        const auth = user && pass ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@` : "";
        const hostsPart = hostsEnv.join(",");
        mongoUri = `mongodb://${auth}${hostsPart}/${db}?retryWrites=true&w=majority&tls=true`;
        console.log("🔁 Using MONGO_HOSTS to build direct connection string");
      }
    }
    // Simple connection like Compass; driver chooses options
    await mongoose.connect(mongoUri);
    console.log("✅ MongoDB Connected successfully");
  } catch (error) {
    console.error("❌ Database connection error:", error.message);
    // If SRV query was refused, try an nslookup-based fallback to build a
    // non-SRV (mongodb://) connection string using the discovered hosts.
    try {
      const isSrvRefusal = error && error.code === "ECONNREFUSED" && /querySrv/i.test(error.message);
      const usingSrv = mongoUri && mongoUri.includes("+srv");
      if (isSrvRefusal && usingSrv) {
        console.log("🔁 SRV query refused — attempting nslookup fallback to build direct hosts list...");
        // extract the host base from the mongodb+srv URI
        let hostBase;
        try {
          const parsed = new URL(mongoUri);
          hostBase = parsed.hostname;
        } catch (e) {
          // fallback parsing
          const m = mongoUri.match(/@([^/]+)\//);
          hostBase = m ? m[1] : null;
        }

        if (!hostBase) throw error;

        const nsCmd = `nslookup -type=SRV _mongodb._tcp.${hostBase}`;
        const { stdout } = await execAsync(nsCmd);
        const lines = stdout.split(/\r?\n/);
        const hosts = [];
        for (const line of lines) {
          const m = line.match(/svr hostname\s*=\s*(\S+)/i) || line.match(/svr hostname\s+:\s+(\S+)/i);
          if (m) hosts.push(m[1]);
        }

        if (hosts.length === 0) throw error;

        // Extract user/pass and database from original URI if possible
        let username = process.env.MONGO_USERNAME;
        let password = process.env.MONGO_PASSWORD;
        let database = process.env.MONGO_DATABASE || "greenfuelmarket";
        try {
          const parsed = new URL(mongoUri);
          if (parsed.username) username = parsed.username;
          if (parsed.password) password = parsed.password;
          if (parsed.pathname && parsed.pathname !== "/") database = parsed.pathname.replace(/^\//, "");
        } catch (e) {
          // ignore
        }

        if (!username || !password) {
          console.error("⚠️ Cannot build fallback connection string because username/password are not available in environment or MONGO_URI");
          throw error;
        }

        const hostsWithPorts = hosts.map(h => `${h}:27017`).join(",");

        // Try to fetch TXT record for additional connection options (replicaSet, authSource, tls, etc.)
        let extraQuery = "retryWrites=true&w=majority&tls=true";
        try {
          const txtCmd = `nslookup -type=TXT ${hostBase}`;
          const { stdout: txtOut } = await execAsync(txtCmd);
          const txtLines = txtOut.split(/\r?\n/);
          const txtParts = [];
          for (const line of txtLines) {
            const m = line.match(/\"(.+?)\"/);
            if (m) txtParts.push(m[1]);
          }
          if (txtParts.length > 0) {
            // Atlas typically includes a single TXT with connection options
            const txt = txtParts.join("");
            // sanitize and append
            extraQuery = txt.replace(/\s+/g, "") || extraQuery;
          }
        } catch (e) {
          // ignore TXT parse errors and fall back to defaults
        }

        const altUri = `mongodb://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${hostsWithPorts}/${database}?${extraQuery}`;
        console.log("🔗 Fallback connection string (masked):", altUri.replace(/:([^:@]+)@/, ':****@'));
        console.log("🔎 Attempting MongoDB connection using fallback hosts...");
        await mongoose.connect(altUri, {
          connectTimeoutMS: 30000,
          serverSelectionTimeoutMS: 30000,
          socketTimeoutMS: 45000,
        });
        console.log("✅ MongoDB Connected successfully (fallback)");
        return;
      }
    } catch (fallbackErr) {
      console.error("❌ Fallback attempt failed:", fallbackErr && fallbackErr.message ? fallbackErr.message : fallbackErr);
    }

    console.error("Full error:", error);
    process.exit(1);
  }
};

const app = express();

// Middleware
app.use(express.json());
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
].filter(Boolean);
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(null, true); // allow in dev; restrict in production
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET || "fallback_secret",
    resave: false,
    saveUninitialized: false,
  })
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/materials", materialsRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/deliveries", deliveryRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/feedbacks", feedbackRoutes);

app.get("/", (req, res) => {
  res.send("✅ GreenFuel Market API server running");
});

// Start Server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () =>
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  );
});

export default app;
