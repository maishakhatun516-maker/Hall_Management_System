const express = require("express")
const router = express.Router()
const Hall = require("./models/Hall")

// Debug route to test database connection and data
router.get("/debug/halls", async (req, res) => {
  try {
    console.log("🔍 Debug: Fetching halls from database...")

    // Get all halls
    const halls = await Hall.find()
    console.log(`🔍 Debug: Found ${halls.length} halls in database`)

    // Get collection stats
    const stats = await Hall.collection.stats()
    console.log("🔍 Debug: Collection stats:", {
      count: stats.count,
      size: stats.size,
    })

    res.json({
      success: true,
      count: halls.length,
      halls: halls,
      stats: {
        count: stats.count,
        size: stats.size,
      },
    })
  } catch (error) {
    console.error("🔍 Debug: Error fetching halls:", error)
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack,
    })
  }
})

// Debug route to test database connection
router.get("/debug/connection", async (req, res) => {
  try {
    const mongoose = require("mongoose")

    const connectionState = mongoose.connection.readyState
    const states = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    }

    res.json({
      state: connectionState,
      stateText: states[connectionState],
      database: mongoose.connection.name,
      host: mongoose.connection.host,
      port: mongoose.connection.port,
    })
  } catch (error) {
    res.status(500).json({
      error: error.message,
    })
  }
})

module.exports = router
