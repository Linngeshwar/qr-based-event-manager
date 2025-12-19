# Quick Start Guide

## Prerequisites

Before starting, ensure you have:
- Node.js (v14 or higher)
- MongoDB installed and running OR Azure CosmosDB account
- Google Cloud Console account

## Step-by-Step Setup

### 1. Install Dependencies ✅
Already done! Dependencies are installed.

### 2. Configure Google OAuth

1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select existing)
3. Go to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client ID"
5. Configure OAuth consent screen if prompted
6. Application type: "Web application"
7. Add authorized redirect URI:
   ```
   http://localhost:3000/auth/google/callback
   ```
8. Copy the Client ID and Client Secret

### 3. Set Up Environment Variables

Create `.env` file from template:
```bash
cp .env.example .env
```

Edit `.env` and fill in:
```env
# Your values
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
JWT_SECRET=your-random-secret-key-min-32-chars

# MongoDB (choose one)
# Local:
MONGODB_URI=mongodb://localhost:27017/event-manager
# OR Azure CosmosDB:
# MONGODB_URI=mongodb://username:password@host:10255/database?ssl=true&replicaSet=globaldb
```

### 4. Start MongoDB (if using local)

**Windows:**
```bash
# If installed as service, it should already be running
# Otherwise:
mongod --dbpath="C:\data\db"
```

**Mac/Linux:**
```bash
mongod
```

**Or use Docker:**
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

### 5. Start the Server

Development mode (recommended):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

You should see:
```
🚀 Server running on http://localhost:3000
📊 Environment: development
MongoDB connected successfully
```

### 6. Test the Setup

#### Option A: Browser Test
1. Open browser: http://localhost:3000
2. You should see the API info page

#### Option B: Test Authentication
1. Visit: http://localhost:3000/auth/google
2. Sign in with Google
3. You'll be redirected with a JWT token in URL

### 7. Make Yourself Admin

After first login, update your role in MongoDB:

```javascript
// MongoDB Shell
use event-manager
db.users.updateOne(
  { email: "your-email@gmail.com" },
  { $set: { role: "admin" } }
)
```

Or using MongoDB Compass:
1. Connect to mongodb://localhost:27017
2. Open `event-manager` database
3. Open `users` collection
4. Find your user by email
5. Edit document and change `role` to `"admin"`

### 8. Create Your First Event

Use the API_TESTING.md file for detailed examples, or:

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Workshop",
    "description": "My first test event",
    "date": "2026-01-20T00:00:00.000Z",
    "startTime": "10:00 AM",
    "endTime": "12:00 PM",
    "venue": "Main Hall",
    "capacity": 100,
    "eventType": "workshop"
  }'
```

## Next Steps

1. ✅ Server is running
2. ✅ Can authenticate with Google
3. ✅ Can create events (as admin)
4. 📱 Build frontend to consume this API
5. 📊 Set up team member roles
6. 🎫 Test QR code generation and scanning

## Common URLs

- **API Root**: http://localhost:3000
- **Login**: http://localhost:3000/auth/google
- **Events**: http://localhost:3000/api/events
- **Profile**: http://localhost:3000/api/profile (requires auth)

## Troubleshooting

### "MongoDB connection error"
- Is MongoDB running? Check with `mongod --version`
- Is the connection string correct in `.env`?

### "Invalid client" error on Google login
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Verify redirect URI in Google Console matches exactly

### "Not authorized" on API calls
- Include Authorization header: `Authorization: Bearer {token}`
- Token might be expired (default 7 days)

### Port 3000 already in use
- Change PORT in `.env` file
- Or stop the other service using port 3000

## Project Structure

```
backend/
├── config/
│   ├── database.js          # MongoDB connection
│   └── passport.js           # Google OAuth config
├── middleware/
│   └── auth.js               # JWT middleware
├── models/
│   ├── User.js               # User schema
│   ├── Event.js              # Event schema
│   └── Registration.js       # Registration schema
├── routes/
│   ├── auth.js               # Authentication routes
│   ├── events.js             # Event CRUD
│   ├── registrations.js      # Event registration & QR
│   └── checkin.js            # Check-in endpoints
├── .env                      # Environment variables
├── .env.example              # Template
├── server.js                 # Entry point
└── package.json              # Dependencies
```

## Ready to Deploy?

See README.md for Azure deployment instructions.

## Need Help?

- Check API_TESTING.md for endpoint examples
- Review README.md for detailed documentation
- Check server logs for error messages
