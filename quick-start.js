const { execSync } = require("child_process")
const fs = require("fs")
const path = require("path")

console.log("🚀 Quick Start - Hall Management System Backend\n")

function runCommand(command, description) {
  console.log(`📋 ${description}...`)
  try {
    execSync(command, { stdio: "inherit", cwd: __dirname })
    console.log(`✅ ${description} completed\n`)
    return true
  } catch (error) {
    console.log(`❌ ${description} failed:`, error.message)
    return false
  }
}

function createEnvIfNotExists() {
  const envPath = path.join(__dirname, ".env")

  if (!fs.existsSync(envPath)) {
    console.log("📝 Creating .env file...")
    const envContent = `PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/hall_management
`
    fs.writeFileSync(envPath, envContent)
    console.log("✅ .env file created\n")
  } else {
    console.log("✅ .env file already exists\n")
  }
}

async function quickStart() {
  console.log("Starting automated setup...\n")

  // Step 1: Create .env if it doesn't exist
  createEnvIfNotExists()

  // Step 2: Install dependencies
  if (!runCommand("npm install", "Installing dependencies")) {
    console.log("❌ Failed to install dependencies. Please run manually: npm install")
    return
  }

  // Step 3: Test connection
  console.log("🔗 Testing MongoDB connection...")
  try {
    execSync("node test-connection.js", { stdio: "inherit", cwd: __dirname })
  } catch (error) {
    console.log("⚠️  MongoDB connection test failed. Continuing with setup...")
  }

  // Step 4: Seed database
  console.log("🌱 Seeding database...")
  try {
    execSync("node seed.js", { stdio: "inherit", cwd: __dirname })
    console.log("✅ Database seeded successfully\n")
  } catch (error) {
    console.log("⚠️  Database seeding failed. You may need to configure MongoDB first.")
    console.log("   Run 'npm run troubleshoot' for detailed diagnostics\n")
  }

  // Step 5: Start server
  console.log("🚀 Starting server...")
  console.log("   Server will start on http://localhost:5000")
  console.log("   Press Ctrl+C to stop the server\n")

  try {
    execSync("node server.js", { stdio: "inherit", cwd: __dirname })
  } catch (error) {
    console.log("❌ Server failed to start. Run 'npm run troubleshoot' for diagnostics")
  }
}

quickStart()
