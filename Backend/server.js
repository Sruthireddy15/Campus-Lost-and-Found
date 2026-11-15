require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// =========================================
// CORS Configuration
// =========================================

app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "https://campus-lost-and-found-frontend-uaz8.onrender.com"
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// =========================================
// Middleware
// =========================================

app.use(express.json());

// Request Logger
app.use((req, res, next) => {
    console.log("Incoming request:", req.method, req.url);
    next();
});

// =========================================
// Import Routes
// =========================================

const itemRoutes = require("./routes/itemRoutes");
const authRoutes = require("./routes/authRoutes");
const claimRoutes = require("./routes/claimRoutes");

// =========================================
// API Routes
// =========================================

app.use("/api/items", itemRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/claims", (req, res, next) => {
    console.log("CLAIMS ROUTE RECEIVED:", req.method, req.url);
    next();
}, claimRoutes);

// =========================================
// Home Route
// =========================================

app.get("/", (req, res) => {
    res.send("Campus Lost and Found Backend is Running!");
});

// Test Route
app.get("/test", (req, res) => {
    res.send("Test route is working!");
});

// =========================================
// Server Port
// =========================================

const PORT = process.env.PORT || 5000;

// =========================================
// Start Server
// =========================================

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server startup failed:", error.message);
    }
};

startServer();