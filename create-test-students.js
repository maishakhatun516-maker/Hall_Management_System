const mongoose = require("mongoose")
const dotenv = require("dotenv")
const Student = require("./models/Student")

// Load environment variables
dotenv.config()

// Sample students data
const testStudents = [
  {
    id: "2020101",
    name: "Ahmed Rahman",
    department: "Computer Science",
    gender: "male",
    hallName: "Al-Beruni Hall",
    roomNumber: "203",
    seatNumber: "2",
  },
  {
    id: "2020102",
    name: "Fatima Khan",
    department: "Mathematics",
    gender: "female",
    hallName: "Sheikh Hasina Hall",
    roomNumber: "105",
    seatNumber: "1",
  },
  {
    id: "2020103",
    name: "Mohammad Ali",
    department: "Physics",
    gender: "male",
    hallName: "Mir Mosharraf Hossain Hall",
    roomNumber: "301",
    seatNumber: "3",
  },
  {
    id: "2020104",
    name: "Rashida Begum",
    department: "Chemistry",
    gender: "female",
    hallName: "Begum Khaleda Zia Hall",
    roomNumber: "207",
    seatNumber: "4",
  },
]

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => {
    console.error("Could not connect to MongoDB", err)
    process.exit(1)
  })

// Create test students
async function createTestStudents() {
  try {
    console.log("🧪 Creating test students...")

    for (const studentData of testStudents) {
      // Check if student already exists
      const existingStudent = await Student.findOne({ id: studentData.id })

      if (existingStudent) {
        console.log(`⚠️  Student ${studentData.id} already exists, skipping...`)
        continue
      }

      const student = new Student(studentData)
      await student.save()
      console.log(`✅ Created test student: ${student.name} (ID: ${student.id})`)
    }

    console.log("\n🎉 Test students created successfully!")
    console.log("\n📋 You can now test student login with these credentials:")

    testStudents.forEach((student) => {
      console.log(`\n👤 Student ID: ${student.id}`)
      console.log(`   Name: ${student.name}`)
      console.log(`   Department: ${student.department}`)
      console.log(`   Gender: ${student.gender}`)
      console.log(`   Hall: ${student.hallName}`)
      console.log(`   Room: ${student.roomNumber}, Seat: ${student.seatNumber}`)
    })

    process.exit(0)
  } catch (error) {
    console.error("❌ Error creating test students:", error)
    process.exit(1)
  }
}

// Run the function
createTestStudents()
