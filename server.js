const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const dotenv = require("dotenv")

// Load environment variables first
dotenv.config()

// Initialize express app
const app = express()

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:8080",
      "http://127.0.0.1:8080",
      "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:5500",
    ],
    credentials: true,
  }),
)
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path} - ${new Date().toISOString()}`)
  next()
})

// Health check route (before MongoDB connection)
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
    environment: process.env.NODE_ENV || "development",
    nodeVersion: process.version,
  })
})

// Test route
app.get("/api/test", (req, res) => {
  res.json({
    message: "Server is running!",
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
  })
})

// Route listing endpoint for debugging
app.get("/api/routes", (req, res) => {
  const routes = []

  app._router.stack.forEach((middleware) => {
    if (middleware.route) {
      // Direct route
      routes.push({
        path: middleware.route.path,
        methods: Object.keys(middleware.route.methods),
      })
    } else if (middleware.name === "router") {
      // Router middleware
      middleware.handle.stack.forEach((handler) => {
        if (handler.route) {
          routes.push({
            path: handler.route.path,
            methods: Object.keys(handler.route.methods),
          })
        }
      })
    }
  })

  res.json({
    message: "Registered routes",
    routes: routes,
    totalRoutes: routes.length,
  })
})

// Setup routes function - called immediately
function setupRoutes() {
  try {
    console.log("🔧 Setting up API routes...")

    // Import routes with error handling
    let hallRoutes, roomRoutes, seatRoutes, studentRoutes, debugRoutes

    try {
      hallRoutes = require("./routes/halls")
      console.log("✅ Imported halls routes")
    } catch (error) {
      console.error("❌ Failed to import halls routes:", error.message)
      return false
    }

    try {
      roomRoutes = require("./routes/rooms")
      console.log("✅ Imported rooms routes")
    } catch (error) {
      console.error("❌ Failed to import rooms routes:", error.message)
      return false
    }

    try {
      seatRoutes = require("./routes/seats")
      console.log("✅ Imported seats routes")
    } catch (error) {
      console.error("❌ Failed to import seats routes:", error.message)
      return false
    }

    try {
      studentRoutes = require("./routes/students")
      console.log("✅ Imported students routes")
    } catch (error) {
      console.error("❌ Failed to import students routes:", error.message)
      return false
    }

    try {
      debugRoutes = require("./debug-routes")
      console.log("✅ Imported debug routes")
    } catch (error) {
      console.error("❌ Failed to import debug routes:", error.message)
      return false
    }

    // Setup API routes
    app.use("/api/halls", hallRoutes)
    console.log("✅ Registered /api/halls routes")

    app.use("/api/rooms", roomRoutes)
    console.log("✅ Registered /api/rooms routes")

    app.use("/api/seats", seatRoutes)
    console.log("✅ Registered /api/seats routes")

    app.use("/api/students", studentRoutes)
    console.log("✅ Registered /api/students routes")

    app.use("/api", debugRoutes)
    console.log("✅ Registered /api debug routes")

    console.log("✅ Routes setup completed")
    console.log("📍 Available endpoints:")
    console.log("   - GET  /api/health")
    console.log("   - GET  /api/test")
    console.log("   - GET  /api/routes (debug)")
    console.log("   - GET  /api/halls")
    console.log("   - POST /api/halls")
    console.log("   - GET  /api/halls/:id")
    console.log("   - GET  /api/rooms/hall/:hallId")
    console.log("   - GET  /api/seats/room/:roomId")
    console.log("   - POST /api/seats/book")
    console.log("   - GET  /api/students/:id")
    console.log("   - POST /api/students")
    console.log("   - GET  /api/debug/halls")
    console.log("   - GET  /api/debug/connection")

    return true
  } catch (error) {
    console.error("❌ Error setting up routes:", error.message)
    console.error("Stack trace:", error.stack)
    return false
  }
}

// Set up routes immediately (before MongoDB connection)
const routesSetup = setupRoutes()
if (!routesSetup) {
  console.error("❌ Failed to set up routes. Exiting...")
  process.exit(1)
}

// MongoDB connection function
async function connectToMongoDB() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/hall_management"

    console.log("🔗 Attempting to connect to MongoDB...")
    console.log("URI:", mongoUri.replace(/\/\/.*@/, "//***:***@")) // Hide credentials in logs

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    })

    console.log("✅ Connected to MongoDB successfully")
    console.log("Database:", mongoose.connection.name)
    console.log("Host:", mongoose.connection.host)
    console.log("Port:", mongoose.connection.port)
  } catch (error) {
    console.error("❌ MongoDB connection failed:")
    console.error("Error:", error.message)

    if (error.message.includes("ENOTFOUND")) {
      console.error("🔍 DNS resolution failed. Check your internet connection and MongoDB URI.")
    } else if (error.message.includes("authentication failed")) {
      console.error("🔐 Authentication failed. Check your username and password.")
    } else if (error.message.includes("ECONNREFUSED")) {
      console.error("🚫 Connection refused. Make sure MongoDB is running.")
    }

    console.log("\n📋 Troubleshooting steps:")
    console.log("1. Check your MONGODB_URI in .env file")
    console.log("2. Ensure MongoDB service is running (if local)")
    console.log("3. Check network connectivity")
    console.log("4. Verify database credentials")

    process.exit(1)
  }
}

// MongoDB connection event listeners
mongoose.connection.on("connected", () => {
  console.log("🟢 Mongoose connected to MongoDB")
})

mongoose.connection.on("error", (err) => {
  console.error("🔴 Mongoose connection error:", err)
})

mongoose.connection.on("disconnected", () => {
  console.log("🟡 Mongoose disconnected from MongoDB")
})

mongoose.connection.on("reconnected", () => {
  console.log("🟢 Mongoose reconnected to MongoDB")
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err)
  res.status(500).json({
    message: "Internal server error",
    error: process.env.NODE_ENV === "development" ? err.message : "Something went wrong",
  })
})

// 404 handler
app.use("*", (req, res) => {
  console.log(`❌ 404 - Route not found: ${req.method} ${req.originalUrl}`)
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      "GET /api/health",
      "GET /api/test",
      "GET /api/routes",
      "GET /api/halls",
      "POST /api/halls",
      "GET /api/debug/halls",
      "GET /api/debug/connection",
    ],
  })
})

// Start server function
async function startServer() {
  try {
    // Start server first
    const PORT = process.env.PORT || 5000
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`📍 Health check: http://localhost:${PORT}/api/health`)
      console.log(`📍 Test endpoint: http://localhost:${PORT}/api/test`)
      console.log(`📍 Routes list: http://localhost:${PORT}/api/routes`)
      console.log(`📍 API Base URL: http://localhost:${PORT}/api`)
      console.log(`📍 Node.js version: ${process.version}`)
    })

    // Then connect to MongoDB
    await connectToMongoDB()

    return server
  } catch (error) {
    console.error("❌ Failed to start server:", error)
    process.exit(1)
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down gracefully...")
  try {
    await mongoose.connection.close()
    console.log("✅ MongoDB connection closed")
  } catch (error) {
    console.error("❌ Error closing MongoDB connection:", error)
  }
  process.exit(0)
})

process.on("SIGTERM", async () => {
  console.log("\n🛑 SIGTERM received, shutting down gracefully...")
  try {
    await mongoose.connection.close()
    console.log("✅ MongoDB connection closed")
  } catch (error) {
    console.error("❌ Error closing MongoDB connection:", error)
  }
  process.exit(0)
})

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Promise Rejection:", err)
  process.exit(1)
})

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err)
  process.exit(1)
})

// Start the server
startServer()
