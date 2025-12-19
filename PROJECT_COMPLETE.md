## 🎉 Project Setup Complete!

Your **Digital Event Manager Backend** is ready to use!

---

## ✅ What's Been Created

### 📂 Project Structure
```
backend/
├── config/           # Database & OAuth configuration
├── middleware/       # JWT authentication & authorization
├── models/          # MongoDB schemas (User, Event, Registration)
├── routes/          # API endpoints
├── node_modules/    # Dependencies (installed)
├── server.js        # Main application
└── Documentation files
```

### 🔧 Features Implemented

✅ **Google OAuth Authentication**
- Login with Google account
- Automatic user creation/update
- Secure JWT token generation

✅ **Event Management**
- Create, read, update, delete events
- Capacity tracking
- Event types: workshop, talk, panel, networking

✅ **Registration System**
- Register for events
- Automatic QR code generation (unique per registration)
- QR code as downloadable image
- View my registrations

✅ **Dual Check-in System**
- **Building Check-in** (Registration Team at entrance)
  - Marks user as "in the building"
  - Updates User.checkedIn status
- **Session Check-in** (Event Team at rooms)
  - Marks attendance at specific session
  - Updates Registration.attended status
  - Requires building check-in first

✅ **Role-Based Access Control**
- `user`: Regular attendee
- `admin`: Full system access
- `registration-team`: Can check-in at building
- `event-team`: Can check-in at sessions

✅ **Statistics Dashboard**
- Building check-in count
- Session attendance rates
- Real-time analytics

---

## 🚀 Next Steps

### 1. Configure Google OAuth (Required)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create/select project
3. Enable "Google+ API"
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:3000/auth/google/callback`
6. Copy Client ID & Secret to `.env` file

### 2. Set Up MongoDB (Required)

**Option A: Local MongoDB**
```bash
# Install MongoDB, then start it
mongod
```

**Option B: MongoDB Atlas (Cloud - Free tier available)**
1. Create account at mongodb.com/atlas
2. Create cluster
3. Get connection string
4. Update MONGODB_URI in `.env`

**Option C: Azure CosmosDB**
1. Create CosmosDB account in Azure
2. Select MongoDB API
3. Get connection string
4. Update MONGODB_URI in `.env`

### 3. Update .env File

Open `backend/.env` and fill in:
```env
GOOGLE_CLIENT_ID=your-actual-client-id
GOOGLE_CLIENT_SECRET=your-actual-secret
JWT_SECRET=your-random-secret-min-32-chars
MONGODB_URI=your-mongodb-connection-string
```

### 4. Start the Server

```bash
cd backend
npm run dev
```

You should see:
```
🚀 Server running on http://localhost:3000
📊 Environment: development
MongoDB connected successfully
```

### 5. Test It!

**Browser:** Visit `http://localhost:3000`

**Login:** Visit `http://localhost:3000/auth/google`

---

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| **README.md** | Complete system documentation |
| **QUICKSTART.md** | Step-by-step setup guide |
| **SYSTEM_OVERVIEW.md** | High-level system explanation |
| **FLOW_DIAGRAMS.md** | Visual flow diagrams |
| **API_TESTING.md** | API endpoint examples |
| **.env.example** | Environment variables template |

---

## 🎯 Quick Testing Guide

### 1. Authenticate
```bash
# Visit in browser
http://localhost:3000/auth/google
# Copy JWT token from redirect URL
```

### 2. Make Yourself Admin
```javascript
// In MongoDB shell or Compass
db.users.updateOne(
  { email: "your-email@gmail.com" },
  { $set: { role: "admin" } }
)
```

### 3. Create Test Event
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Event",
    "description": "My first event",
    "date": "2026-02-01T00:00:00.000Z",
    "startTime": "10:00 AM",
    "endTime": "12:00 PM",
    "venue": "Main Hall",
    "capacity": 50,
    "eventType": "workshop"
  }'
```

### 4. Register for Event
```bash
curl -X POST http://localhost:3000/api/registrations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"eventId": "EVENT_ID"}'
```

---

## 🌐 API Endpoints Reference

### Authentication
- `GET /auth/google` - Login with Google
- `GET /api/profile` - Get current user (requires auth)

### Events
- `GET /api/events` - List all events
- `POST /api/events` - Create event (admin)
- `GET /api/events/:id` - Get single event
- `PUT /api/events/:id` - Update event (admin)
- `DELETE /api/events/:id` - Delete event (admin)

### Registrations
- `POST /api/registrations` - Register for event
- `GET /api/registrations/my-registrations` - My registrations
- `GET /api/registrations/:id` - Get registration with QR
- `DELETE /api/registrations/:id` - Cancel registration

### Check-ins
- `POST /api/checkin/building` - Building entrance (reg team)
- `POST /api/checkin/session` - Session room (event team)
- `GET /api/checkin/verify/:qrCode` - Verify QR code
- `GET /api/checkin/stats/building` - Building stats (admin)
- `GET /api/checkin/stats/event/:id` - Event stats (admin)

### Users
- `GET /api/users/me` - My profile with registrations
- `GET /api/users` - All users (admin)
- `PUT /api/users/:id/role` - Update user role (admin)

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Authentication**: Passport.js (Google OAuth) + JWT
- **Database**: MongoDB (Mongoose ODM)
- **QR Codes**: qrcode npm package
- **Security**: bcryptjs, CORS protection
- **Dev Tools**: Nodemon for hot reload

---

## 📊 Database Collections

### users
- Stores user info from Google OAuth
- Tracks building check-in status
- Manages roles

### events
- All event details
- Capacity management
- Speaker information

### registrations
- Links users to events
- Stores unique QR codes
- Tracks session attendance

---

## 🔒 Security Features

✅ JWT tokens (7-day expiry)
✅ Role-based access control
✅ Google OAuth (no password storage)
✅ CORS protection
✅ Environment variable security
✅ Unique QR codes (crypto random)

---

## 🚨 Common Issues & Solutions

### "MongoDB connection error"
➡️ Make sure MongoDB is running
➡️ Check MONGODB_URI in `.env`

### "Invalid client" on Google login
➡️ Verify Google OAuth credentials in `.env`
➡️ Check redirect URI in Google Console

### "Not authorized" on API calls
➡️ Include header: `Authorization: Bearer {token}`
➡️ Token might be expired (re-login)

### Port 3000 already in use
➡️ Change PORT in `.env` file
➡️ Or kill process: `lsof -ti:3000 | xargs kill` (Mac/Linux)

---

## 📱 Frontend Integration

Your frontend needs to:

1. **Handle OAuth**
   - Redirect to `/auth/google`
   - Capture JWT token from redirect URL
   - Store token (localStorage/sessionStorage)

2. **Make API Calls**
   ```javascript
   fetch('http://localhost:3000/api/events', {
     headers: {
       'Authorization': `Bearer ${token}`
     }
   })
   ```

3. **Display QR Codes**
   - Registration endpoint returns base64 image
   - Display in `<img>` tag

4. **Scan QR Codes** (for team members)
   - Use library like `html5-qrcode`
   - Send scanned data to check-in endpoints

---

## 🎓 Learning Resources

- **Express.js**: https://expressjs.com/
- **MongoDB**: https://www.mongodb.com/docs/
- **Passport.js**: https://www.passportjs.org/
- **JWT**: https://jwt.io/introduction
- **Google OAuth**: https://developers.google.com/identity

---

## 🚀 Deployment to Azure

1. Create Azure Web App (Node.js runtime)
2. Set environment variables in Azure Portal
3. Create Azure CosmosDB with MongoDB API
4. Deploy via:
   - Azure CLI
   - GitHub Actions
   - VS Code Azure extension

See README.md for detailed deployment steps.

---

## 📞 Support

If you encounter issues:

1. Check the documentation files
2. Review server logs for errors
3. Verify `.env` configuration
4. Ensure MongoDB is running
5. Test with curl/Postman first

---

## ✨ What Makes This System Special

🎯 **Dual Check-in Logic**
- Separates building entry from session attendance
- Prevents session check-in without building check-in
- Better analytics and security

🎫 **Smart QR Codes**
- One QR code per registration
- Works for both check-in types
- Cryptographically unique

👥 **Role-Based Teams**
- Registration Team (entrance)
- Event Team (sessions)
- Clear separation of duties

📊 **Real-time Stats**
- Building occupancy
- Session attendance rates
- No-show tracking

---

## 🎉 You're All Set!

Your event management backend is production-ready. Just add:
1. Google OAuth credentials
2. MongoDB connection
3. Strong JWT secret

Then start building your frontend! 🚀

---

**Need help?** Check the documentation files in the backend folder.

**Ready to code?** Run `npm run dev` and start testing!

Good luck with your event manager! 🎊
