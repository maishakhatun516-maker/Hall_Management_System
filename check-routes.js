const fs = require("fs")
const path = require("path")

console.log("🔍 Checking route files...")

const routesDir = path.join(__dirname, "routes")
const requiredRoutes = ["halls.js", "rooms.js", "seats.js", "students.js"]

console.log("📁 Routes directory:", routesDir)
console.log("📁 Directory exists:", fs.existsSync(routesDir))

if (fs.existsSync(routesDir)) {
  const files = fs.readdirSync(routesDir)
  console.log("📄 Files in routes directory:", files)

  requiredRoutes.forEach((file) => {
    const filePath = path.join(routesDir, file)
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file} exists`)

      // Try to require the file to check for syntax errors
      try {
        const route = require(filePath)
        console.log(`✅ ${file} can be imported`)
        console.log(`   Type: ${typeof route}`)
        console.log(`   Constructor: ${route.constructor.name}`)
      } catch (error) {
        console.log(`❌ ${file} has import error:`, error.message)
      }
    } else {
      console.log(`❌ ${file} missing`)
    }
  })
} else {
  console.log("❌ Routes directory does not exist!")
}

// Check if debug-routes.js exists
const debugRoutesPath = path.join(__dirname, "debug-routes.js")
console.log(`\n🔍 Debug routes file exists: ${fs.existsSync(debugRoutesPath)}`)

if (fs.existsSync(debugRoutesPath)) {
  try {
    const debugRoutes = require(debugRoutesPath)
    console.log("✅ debug-routes.js can be imported")
    console.log(`   Type: ${typeof debugRoutes}`)
    console.log(`   Constructor: ${debugRoutes.constructor.name}`)
  } catch (error) {
    console.log("❌ debug-routes.js has import error:", error.message)
  }
}
