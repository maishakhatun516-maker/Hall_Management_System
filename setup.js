const fs = require("fs")
const path = require("path")
const readline = require("readline")

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
})

console.log("🚀 Hall Management System Setup\n")

// Check if .env file exists
const envPath = path.join(__dirname, ".env")
if (!fs.existsSync(envPath)) {
  console.log("Creating .env file...")

  rl.question("Enter MongoDB URI (or press Enter for local MongoDB): ", (mongoUri) => {
    const uri = mongoUri || "mongodb://localhost:27017/hall_management"
    const port = 5000

    const envContent = `PORT=${port}
MONGODB_URI=${uri}
NODE_ENV=development
`

    fs.writeFileSync(envPath, envContent)
    console.log("✅ .env file created successfully")

    console.log("\n📋 Next steps:")
    console.log("1. Run 'npm install' to install dependencies")
    console.log("2. Run 'npm run seed' to seed the database")
    console.log("3. Run 'npm run dev' to start the server")

    rl.close()
  })
} else {
  console.log("✅ .env file already exists")
  console.log("\n📋 Next steps:")
  console.log("1. Run 'npm install' to install dependencies")
  console.log("2. Run 'npm run seed' to seed the database")
  console.log("3. Run 'npm run dev' to start the server")
  rl.close()
}
