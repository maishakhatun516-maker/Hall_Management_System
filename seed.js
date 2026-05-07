const mongoose = require("mongoose")
const dotenv = require("dotenv")
const fs = require("fs")
const path = require("path")

// Load environment variables
dotenv.config()

// Check if models directory exists
const modelsDir = path.join(__dirname, "models")
if (!fs.existsSync(modelsDir)) {
  console.error("❌ Models directory not found. Please make sure you're in the correct directory.")
  process.exit(1)
}

// Import models
let Hall, Room, Seat, Student
try {
  Hall = require("./models/Hall")
  Room = require("./models/Room")
  Seat = require("./models/Seat")
  Student = require("./models/Student")
} catch (err) {
  console.error("❌ Error importing models:", err.message)
  process.exit(1)
}

// Initial hall data
const initialHalls = [
  { name: "Al-Beruni Hall", type: "boys", floors: 3, availability: 40 },
  { name: "Mir Mosharraf Hossain Hall", type: "boys", floors: 3, availability: 40 },
  { name: "Shaheed Salam-Barkat Hall", type: "boys", floors: 3, availability: 40 },
  { name: "A.F.M Kamaluddin Hall", type: "boys", floors: 3, availability: 40 },
  { name: "Shaheed Rafiq-Jabbar Hall", type: "boys", floors: 3, availability: 40 },
  { name: "Begum Khaleda Zia Hall", type: "girls", floors: 3, availability: 40 },
  { name: "Sheikh Hasina Hall", type: "girls", floors: 3, availability: 40 },
  { name: "Fazilatunnesa Hall", type: "girls", floors: 3, availability: 40 },
  { name: "Pritilata Hall", type: "girls", floors: 3, availability: 40 },
  { name: "Jahanara Imam Hall", type: "girls", floors: 3, availability: 40 },
]

// Sample student data
const sampleStudent = {
  id: "2020101",
  name: "Ahmed Rahman",
  department: "Computer Science",
  gender: "male",
}

// Connect to MongoDB
console.log("🔗 Connecting to MongoDB...")
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/hall_management"

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log("✅ Connected to MongoDB successfully")
    console.log("Database:", mongoose.connection.name)
    seedDatabase()
  })
  .catch((err) => {
    console.error("❌ Could not connect to MongoDB:", err.message)
    console.log("\nPlease check your MongoDB connection string in the .env file.")
    console.log("If you're using MongoDB Atlas, make sure your IP is whitelisted.")
    console.log("If you're using a local MongoDB, make sure it's running.")
    process.exit(1)
  })

// Seed function
async function seedDatabase() {
  try {
    console.log("\n🧹 Clearing existing data...")

    // Clear existing data
    await Hall.deleteMany({})
    await Room.deleteMany({})
    await Seat.deleteMany({})
    await Student.deleteMany({})

    console.log("✅ Cleared existing data")

    console.log("\n🏗️ Creating halls...")

    // Create halls
    for (const hallData of initialHalls) {
      const hall = new Hall(hallData)
      const savedHall = await hall.save()
      console.log(`✅ Created hall: ${savedHall.name} (ID: ${savedHall._id})`)

      // Create 10 rooms for each hall
      for (let i = 1; i <= 10; i++) {
        const room = new Room({
          number: i,
          hallId: savedHall._id,
          occupiedSeats: 0,
        })

        const savedRoom = await room.save()
        console.log(`  📦 Created room ${i} for ${savedHall.name}`)

        // Create 4 seats for each room
        for (let j = 1; j <= 4; j++) {
          const seat = new Seat({
            number: j,
            roomId: savedRoom._id,
            isOccupied: false,
          })

          await seat.save()
        }
      }
    }

    console.log("\n👤 Creating sample student...")

    // Create sample student
    const student = new Student(sampleStudent)
    await student.save()
    console.log(`✅ Created sample student: ${student.name} (ID: ${student.id})`)

    console.log("\n🎉 Database seeded successfully!")
    console.log(`📊 Summary:`)
    console.log(`   - ${initialHalls.length} halls created`)
    console.log(`   - ${initialHalls.length * 10} rooms created`)
    console.log(`   - ${initialHalls.length * 10 * 4} seats created`)
    console.log(`   - 1 sample student created`)

    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}
