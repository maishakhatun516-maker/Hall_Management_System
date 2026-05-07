const express = require("express")
const router = express.Router()

// Simple test route
router.get("/", (req, res) => {
  console.log("🎯 Test route hit!")
  res.json({
    message: "Test route working!",
    timestamp: new Date().toISOString(),
  })
})

router.get("/simple", (req, res) => {
  console.log("🎯 Simple test route hit!")
  res.json({
    message: "Simple test route working!",
    path: req.path,
    method: req.method,
  })
})

module.exports = router
