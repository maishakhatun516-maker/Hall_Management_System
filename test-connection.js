const mongoose = require("mongoose")
const dotenv = require("dotenv")

// Load environment variables
dotenv.config()

async function testConnection() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/hall_management"

    console.log("🔗 Testing MongoDB connection...")
    console.log("URI:", mongoUri.replace(/\/\/.*@/, "//***:***@"))

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    })

    console.log("✅ MongoDB connection successful!")
    console.log("Database:", mongoose.connection.name)
    console.log("Host:", mongoose.connection.host)
    console.log("Port:", mongoose.connection.port)

    // Test a simple operation
    const collections = await mongoose.connection.db.listCollections().toArray()
    console.log(`📊 Found ${collections.length} collections in database`)

    await mongoose.connection.close()
    console.log("✅ Connection test completed successfully")
    process.exit(0)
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

    process.exit(1)
  }
}

testConnection()
