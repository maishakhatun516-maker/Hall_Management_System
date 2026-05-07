const fs = require("fs")
const path = require("path")
const { execSync } = require("child_process")

console.log("🔧 Hall Management System Troubleshooter\n")

// Check Node.js version
function checkNodeVersion() {
  console.log("📋 Checking Node.js version...")
  const nodeVersion = process.version
  console.log(`Node.js version: ${nodeVersion}`)

  const majorVersion = Number.parseInt(nodeVersion.slice(1).split(".")[0])
  if (majorVersion < 16) {
    console.log("⚠️  Warning: Node.js 16+ is recommended")
  } else {
    console.log("✅ Node.js version is compatible")
  }
}

// Check if required files exist
function checkRequiredFiles() {
  console.log("\n📁 Checking required files...")

  const requiredFiles = [
    "package.json",
    "server.js",
    ".env",
    "models/Hall.js",
    "models/Room.js",
    "models/Seat.js",
    "models/Student.js",
    "routes/halls.js",
    "routes/rooms.js",
    "routes/seats.js",
    "routes/students.js",
  ]

  let allFilesExist = true

  requiredFiles.forEach((file) => {
    const filePath = path.join(__dirname, file)
    if (fs.existsSync(filePath)) {
      console.log(`✅ ${file}`)
    } else {
      console.log(`❌ ${file} - MISSING`)
      allFilesExist = false
    }
  })

  return allFilesExist
}

// Check .env configuration
function checkEnvConfig() {
  console.log("\n🔧 Checking .env configuration...")

  const envPath = path.join(__dirname, ".env")
  if (!fs.existsSync(envPath)) {
    console.log("❌ .env file not found")
    return false
  }

  const envContent = fs.readFileSync(envPath, "utf8")
  const envLines = envContent.split("\n").filter((line) => line.trim() && !line.startsWith("#"))

  const requiredVars = ["MONGODB_URI", "PORT"]
  let allVarsPresent = true

  requiredVars.forEach((varName) => {
    const found = envLines.some((line) => line.startsWith(`${varName}=`))
    if (found) {
      console.log(`✅ ${varName}`)
    } else {
      console.log(`❌ ${varName} - MISSING`)
      allVarsPresent = false
    }
  })

  return allVarsPresent
}

// Check if MongoDB is accessible
async function checkMongoConnection() {
  console.log("\n🔗 Testing MongoDB connection...")

  try {
    const mongoose = require("mongoose")
    const dotenv = require("dotenv")
    dotenv.config()

    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/hall_management"
    console.log("URI:", mongoUri.replace(/\/\/.*@/, "//***:***@"))

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    })

    console.log("✅ MongoDB connection successful")
    await mongoose.connection.close()
    return true
  } catch (error) {
    console.log("❌ MongoDB connection failed:", error.message)
    return false
  }
}

// Check if port is available
function checkPort() {
  console.log("\n🔌 Checking port availability...")

  const net = require("net")
  const port = process.env.PORT || 5000

  return new Promise((resolve) => {
    const server = net.createServer()

    server.listen(port, () => {
      server.once("close", () => {
        console.log(`✅ Port ${port} is available`)
        resolve(true)
      })
      server.close()
    })

    server.on("error", () => {
      console.log(`❌ Port ${port} is already in use`)
      resolve(false)
    })
  })
}

// Check dependencies
function checkDependencies() {
  console.log("\n📦 Checking dependencies...")

  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, "package.json"), "utf8"))
    const dependencies = Object.keys(packageJson.dependencies || {})

    let allInstalled = true

    dependencies.forEach((dep) => {
      try {
        require.resolve(dep)
        console.log(`✅ ${dep}`)
      } catch (error) {
        console.log(`❌ ${dep} - NOT INSTALLED`)
        allInstalled = false
      }
    })

    return allInstalled
  } catch (error) {
    console.log("❌ Error reading package.json")
    return false
  }
}

// Main troubleshooting function
async function runTroubleshooting() {
  console.log("🚀 Starting comprehensive system check...\n")

  checkNodeVersion()

  const filesExist = checkRequiredFiles()
  const envConfigured = checkEnvConfig()
  const depsInstalled = checkDependencies()
  const portAvailable = await checkPort()
  const mongoConnected = await checkMongoConnection()

  console.log("\n📊 SUMMARY:")
  console.log("=".repeat(50))
  console.log(`Files exist: ${filesExist ? "✅" : "❌"}`)
  console.log(`Environment configured: ${envConfigured ? "✅" : "❌"}`)
  console.log(`Dependencies installed: ${depsInstalled ? "✅" : "❌"}`)
  console.log(`Port available: ${portAvailable ? "✅" : "❌"}`)
  console.log(`MongoDB connected: ${mongoConnected ? "✅" : "❌"}`)

  if (filesExist && envConfigured && depsInstalled && portAvailable && mongoConnected) {
    console.log("\n🎉 All checks passed! You can start the server with: npm start")
  } else {
    console.log("\n🔧 Issues found. Follow the recommendations below:")

    if (!filesExist) {
      console.log("\n📁 Missing files - ensure you're in the correct backend directory")
    }

    if (!envConfigured) {
      console.log("\n🔧 Environment issues - run: npm run setup")
    }

    if (!depsInstalled) {
      console.log("\n📦 Dependency issues - run: npm install")
    }

    if (!portAvailable) {
      console.log("\n🔌 Port issues - kill existing process or change PORT in .env")
    }

    if (!mongoConnected) {
      console.log("\n🔗 MongoDB issues:")
      console.log("  - For local MongoDB: ensure MongoDB service is running")
      console.log("  - For MongoDB Atlas: check connection string and network access")
      console.log("  - Run: npm run test-connection for detailed MongoDB diagnostics")
    }
  }
}

// Run troubleshooting
runTroubleshooting().catch(console.error)
