require("dotenv").config();
const mongoose = require("mongoose");
const QRCode = require("qrcode");
const crypto = require("crypto");
const User = require("./models/User");
const Event = require("./models/Event");
const Registration = require("./models/Registration");

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

async function seedDatabase() {
  try {
    await Event.deleteMany({});
    await Registration.deleteMany({});
    console.log("Cleared existing events and registrations");

    // Create or update users (upsert to avoid duplicates)
    const userDataList = [
      {
        googleId: "real-admin-001",
        email: "linngeswarb.cs2023@citchennai.net",
        name: "Linngeshwar B",
        role: "admin",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-admin-123",
        email: "admin@test.com",
        name: "Admin User",
        role: "admin",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-staff-456",
        email: "staff@test.com",
        name: "Registration Team",
        role: "registration-team",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-event-789",
        email: "event@test.com",
        name: "Event Team",
        role: "event-team",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-user-101",
        email: "john@test.com",
        name: "John Doe",
        role: "user",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-user-202",
        email: "jane@test.com",
        name: "Jane Smith",
        role: "user",
        picture: "https://via.placeholder.com/150",
      },
      {
        googleId: "dummy-user-303",
        email: "mike@test.com",
        name: "Mike Johnson",
        role: "user",
        picture: "https://via.placeholder.com/150",
      },
    ];

    // Upsert users to avoid duplicate errors
    const users = [];
    for (const userData of userDataList) {
      const user = await User.findOneAndUpdate(
        { email: userData.email },
        userData,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      users.push(user);
    }
    console.log("Created/Updated users:", users.length);

    // Create dummy events
    const events = await Event.create([
      {
        title: "Tech Conference 2026",
        description:
          "Annual technology conference featuring the latest innovations in AI, Cloud, and Web Technologies",
        date: new Date("2026-03-15"),
        startTime: "09:00",
        endTime: "17:00",
        venue: "Main Convention Center, Hall A",
        capacity: 100,
        eventType: "talk",
        status: "upcoming",
        createdBy: users[0]._id,
      },
      {
        title: "AI & Machine Learning Workshop",
        description:
          "Hands-on workshop covering neural networks, deep learning, and practical AI applications",
        date: new Date("2026-04-10"),
        startTime: "10:00",
        endTime: "16:00",
        venue: "Tech Hub, Room 201",
        capacity: 50,
        eventType: "workshop",
        status: "upcoming",
        createdBy: users[0]._id,
      },
      {
        title: "Web Development Panel",
        description:
          "Expert panel discussion on modern web frameworks, best practices, and future trends",
        date: new Date("2026-05-20"),
        startTime: "14:00",
        endTime: "18:00",
        venue: "University Auditorium",
        capacity: 75,
        eventType: "panel",
        status: "upcoming",
        createdBy: users[1]._id,
      },
      {
        title: "Cybersecurity Networking Event",
        description:
          "Connect with security professionals and learn about latest security trends",
        date: new Date("2026-06-05"),
        startTime: "18:00",
        endTime: "21:00",
        venue: "Tech Park, Building B",
        capacity: 60,
        eventType: "networking",
        status: "upcoming",
        createdBy: users[0]._id,
      },
      {
        title: "Cloud Computing Workshop",
        description: "Deep dive into AWS, Azure, and Google Cloud Platform",
        date: new Date("2026-07-12"),
        startTime: "09:00",
        endTime: "15:00",
        venue: "Innovation Center, Lab 3",
        capacity: 40,
        eventType: "workshop",
        status: "upcoming",
        createdBy: users[1]._id,
      },
    ]);
    console.log("Created events:", events.length);

    const registrations = [];

    for (let i = 0; i < 5; i++) {
      const qrCodeData = crypto.randomBytes(16).toString("hex");
      const qrCodeImage = await QRCode.toDataURL(qrCodeData, {
        width: 300,
        margin: 2,
      });
      const reg = await Registration.create({
        user: users[i + 2]._id,
        event: events[0]._id,
        qrCode: qrCodeData,
        qrCodeImage: qrCodeImage,
        registrationStatus: "registered",
      });
      registrations.push(reg);
    }

    for (let i = 0; i < 3; i++) {
      const qrCodeData = crypto.randomBytes(16).toString("hex");
      const qrCodeImage = await QRCode.toDataURL(qrCodeData, {
        width: 300,
        margin: 2,
      });
      const reg = await Registration.create({
        user: users[i + 4]._id,
        event: events[1]._id,
        qrCode: qrCodeData,
        qrCodeImage: qrCodeImage,
        registrationStatus: "registered",
      });
      registrations.push(reg);
    }

    for (let i = 0; i < 2; i++) {
      const qrCodeData = crypto.randomBytes(16).toString("hex");
      const qrCodeImage = await QRCode.toDataURL(qrCodeData, {
        width: 300,
        margin: 2,
      });
      const reg = await Registration.create({
        user: users[i + 2]._id,
        event: events[2]._id,
        qrCode: qrCodeData,
        qrCodeImage: qrCodeImage,
        registrationStatus: "registered",
      });
      registrations.push(reg);
    }

    console.log("Created registrations:", registrations.length);
    console.log("\n✓ Database seeded successfully!\n");
    console.log("=== Test Accounts ===");
    console.log("Admin (You): llinngeswarb.cs2023@citchennai.net");
    console.log("Admin 2: admin@test.com");
    console.log("Registration Team: staff@test.com");
    console.log("Event Team: event@test.com\n");
    console.log("=== Events Created ===");
    events.forEach((e, i) => console.log(`${i + 1}. ${e.title}`));
    console.log("\n=== Sample QR Codes ===");
    registrations
      .slice(0, 3)
      .forEach((r, i) => console.log(`${i + 1}. ${r.qrCode}`));
    console.log("- User 2: jane@test.com (Role: user)");
    console.log("\nTest Registration Codes:");
    registrations.forEach((r) => {
      console.log(`- ${r.registrationCode}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
