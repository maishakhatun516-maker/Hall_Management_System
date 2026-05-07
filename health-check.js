const http = require("http")

const PORT = process.env.PORT || 5000

console.log("🏥 Health Check - Hall Management System Backend")
console.log(`Checking server at http://localhost:${PORT}/api/health\n`)

const options = {
  hostname: "localhost",
  port: PORT,
  path: "/api/health",
  method: "GET",
  timeout: 5000,
}

const req = http.request(options, (res) => {
  let data = ""

  res.on("data", (chunk) => {
    data += chunk
  })

  res.on("end", () => {
    if (res.statusCode === 200) {
      console.log("✅ Server is running and healthy!")
      console.log("Response:", JSON.parse(data))
      console.log("\n🌐 API Base URL: http://localhost:" + PORT + "/api")
      console.log("📊 Available endpoints:")
      console.log("  - GET  /api/health")
      console.log("  - GET  /api/test")
      console.log("  - GET  /api/halls")
      console.log("  - POST /api/halls")
      console.log("  - GET  /api/rooms/hall/:hallId")
      console.log("  - GET  /api/seats/room/:roomId")
      console.log("  - POST /api/seats/book")
      console.log("  - GET  /api/students/:id")
      console.log("  - POST /api/students")
    } else {
      console.log(`❌ Server responded with status: ${res.statusCode}`)
      console.log("Response:", data)
    }
    process.exit(0)
  })
})

req.on("error", (error) => {
  console.log("❌ Server is not running or not accessible")
  console.log("Error:", error.message)
  console.log("\n🔧 Troubleshooting steps:")
  console.log("1. Make sure you are in the backend directory")
  console.log("2. Run: npm run quick-start")
  console.log("3. Or run: npm run troubleshoot")
  console.log("4. Check if MongoDB is running")
  console.log("5. Verify port " + PORT + " is not in use by another process")
  process.exit(1)
})

req.on("timeout", () => {
  console.log("❌ Request timed out - server may be starting up")
  console.log("Wait a moment and try again")
  req.destroy()
  process.exit(1)
})

req.end()
