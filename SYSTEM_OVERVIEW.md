# 🎯 Digital Event Manager - System Overview

## What This System Does

This is a complete backend system that manages digital events from registration to attendance tracking. Think of it as a digital bouncer and attendance tracker for your events.

## The Flow (In Plain English)

### For Attendees:
1. **Login**: Click "Login with Google" → Authenticate → Get a digital ID card (JWT token)
2. **Browse Events**: See all available workshops, talks, panels
3. **Register**: Click register → System saves your spot and generates YOUR unique QR code
4. **Download QR**: Save the QR code to your phone
5. **Event Day**: 
   - Show QR at building entrance → Registration Team scans → You're marked as "in the building"
   - Go to your session room → Event Team scans same QR → You're marked as "attended this specific session"

### For Registration Team (Building Entrance):
1. Login with team credentials
2. Scan attendee's QR code
3. System checks: Is this person registered? 
4. Mark them as checked into the building
5. See their name, event info on screen

### For Event Team (Session Rooms):
1. Login with team credentials  
2. Scan attendee's QR code
3. System checks: Are they checked into building? Are they registered for THIS event?
4. Mark them as attended this session
5. See their details on screen

### For Admins:
1. Create and manage events
2. View statistics:
   - How many people are in the building?
   - How many attended each session?
   - Attendance rates
3. Assign roles to team members

## Key Features

✅ **Google OAuth Login** - No password hassles, just "Login with Google"
✅ **JWT Authentication** - Secure token-based API access
✅ **MongoDB Database** - Stores users, events, registrations
✅ **Automatic QR Code Generation** - Unique code for each registration
✅ **Dual Check-in System** - Track building entry AND session attendance separately
✅ **Role-Based Access** - Different permissions for users, teams, admins
✅ **Real-time Stats** - See attendance metrics instantly
✅ **Azure Ready** - Can deploy to Azure with minimal config

## Technical Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Frontend  │         │   Backend   │         │   MongoDB   │
│  (Your App) │◄───────►│  (Express)  │◄───────►│  (Database) │
└─────────────┘         └─────────────┘         └─────────────┘
                              │
                              ▼
                        ┌──────────┐
                        │  Google  │
                        │  OAuth   │
                        └──────────┘
```

### Tech Stack:
- **Backend**: Node.js + Express.js
- **Authentication**: Google OAuth 2.0 + JWT
- **Database**: MongoDB (Azure CosmosDB compatible)
- **QR Codes**: qrcode npm package
- **Security**: bcryptjs, CORS, JWT
- **Hosting**: Azure-ready (or any cloud platform)

## API Structure

### 📁 Authentication (`/auth`)
- Login with Google
- Get JWT token

### 👥 Users (`/api/users`)
- Get profile
- Manage roles (admin)

### 📅 Events (`/api/events`)
- List all events
- Create/edit/delete (admin only)
- View single event

### 🎫 Registrations (`/api/registrations`)
- Register for event → Get QR code
- View my registrations
- Cancel registration

### ✅ Check-ins (`/api/checkin`)
- Building entrance check-in (Registration Team)
- Session attendance check-in (Event Team)
- Verify QR codes
- View statistics (admin)

## Database Models

### 👤 User
```javascript
{
  googleId: "unique-google-id",
  email: "user@example.com",
  name: "John Doe",
  picture: "https://...",
  role: "user", // user, admin, registration-team, event-team
  checkedIn: false, // Has user entered the building?
  checkInTime: null, // When did they check in?
  lastLogin: Date
}
```

### 📅 Event
```javascript
{
  title: "AI Workshop",
  description: "Learn AI basics",
  date: "2026-01-15",
  startTime: "10:00 AM",
  endTime: "12:00 PM",
  venue: "Room 101",
  capacity: 50,
  currentRegistrations: 23,
  eventType: "workshop", // workshop, talk, panel, networking
  status: "upcoming", // upcoming, ongoing, completed, cancelled
  speakers: [...]
}
```

### 🎫 Registration
```javascript
{
  user: ObjectId, // Link to User
  event: ObjectId, // Link to Event
  qrCode: "unique-hex-code", // The actual QR data
  qrCodeImage: "data:image/png;base64...", // Base64 QR image
  attended: false, // Did they attend the session?
  attendanceTime: null, // When did they attend?
  registrationStatus: "registered" // registered, attended, cancelled
}
```

## Security Features

🔒 **JWT Tokens**: Expire after 7 days, must be included in API requests
🔒 **Role-Based Access**: Different endpoints require different roles
🔒 **Google OAuth**: No password storage, secure third-party auth
🔒 **CORS Protection**: Only configured origins can access API
🔒 **Environment Variables**: Sensitive data never in code

## How Data Flows

### Registration Flow:
```
User clicks "Register for Event"
    ↓
POST /api/registrations {eventId}
    ↓
Check: Event exists? Not full? Not already registered?
    ↓
Generate unique QR code (crypto.randomBytes)
    ↓
Create QR image (base64)
    ↓
Save Registration to MongoDB
    ↓
Return registration with QR code
    ↓
User downloads/saves QR code
```

### Check-in Flow (Building):
```
Registration Team scans QR code
    ↓
POST /api/checkin/building {qrCode}
    ↓
Find Registration by QR code
    ↓
Find linked User
    ↓
Check: Already checked in?
    ↓
Update User.checkedIn = true
    ↓
Update User.checkInTime = now
    ↓
Return success with user info
```

### Check-in Flow (Session):
```
Event Team scans QR code
    ↓
POST /api/checkin/session {qrCode}
    ↓
Find Registration by QR code
    ↓
Check: User checked into building?
    ↓
Check: Already attended?
    ↓
Update Registration.attended = true
    ↓
Update Registration.attendanceTime = now
    ↓
Return success with session info
```

## Deployment Checklist

### Before Going Live:
- [ ] Set up MongoDB production database (Azure CosmosDB recommended)
- [ ] Configure Google OAuth with production domain
- [ ] Set strong JWT_SECRET (min 32 characters)
- [ ] Update FRONTEND_URL to production domain
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring/logging
- [ ] Configure backup strategy for MongoDB

### Azure Deployment:
1. Create Azure Web App
2. Add environment variables in Configuration
3. Connect to Azure CosmosDB (MongoDB API)
4. Deploy code via Git or Azure CLI
5. Update Google OAuth redirect URIs

## File Structure

```
backend/
├── config/
│   ├── database.js          # MongoDB connection logic
│   └── passport.js           # Google OAuth configuration
│
├── middleware/
│   └── auth.js               # JWT verification & role checking
│
├── models/
│   ├── User.js               # User schema & methods
│   ├── Event.js              # Event schema & methods
│   └── Registration.js       # Registration schema & methods
│
├── routes/
│   ├── auth.js               # Google OAuth routes
│   ├── users.js              # User management routes
│   ├── events.js             # Event CRUD routes
│   ├── registrations.js      # Registration & QR routes
│   └── checkin.js            # Check-in routes for both teams
│
├── .env                      # Environment variables (DO NOT COMMIT)
├── .env.example              # Template for .env
├── .gitignore                # Git ignore rules
├── server.js                 # Main application entry point
├── package.json              # Dependencies & scripts
│
├── README.md                 # Full documentation
├── QUICKSTART.md             # Setup guide
└── API_TESTING.md            # API testing examples
```

## Common Use Cases

### Creating an Event
```javascript
// POST /api/events (Admin only)
{
  "title": "Web Development Workshop",
  "description": "Learn modern web dev",
  "date": "2026-02-01T00:00:00.000Z",
  "startTime": "2:00 PM",
  "endTime": "4:00 PM",
  "venue": "Computer Lab",
  "capacity": 30,
  "eventType": "workshop"
}
```

### Registering for Event
```javascript
// POST /api/registrations
{
  "eventId": "507f1f77bcf86cd799439011"
}
// Returns: QR code as base64 image
```

### Scanning at Building Entrance
```javascript
// POST /api/checkin/building
{
  "qrCode": "a1b2c3d4e5f6..."
}
// Returns: User checked in to building
```

### Scanning at Session Room
```javascript
// POST /api/checkin/session
{
  "qrCode": "a1b2c3d4e5f6..."
}
// Returns: User attended session
```

## Why This Architecture?

### JWT instead of Sessions
- Stateless (scales better)
- Works across multiple servers
- Perfect for mobile apps
- No session storage needed

### Dual Check-in System
- Separates building entry from session attendance
- Registration Team doesn't need event details
- Event Team can verify room access
- Better analytics (building visitors vs session attendees)

### QR Codes
- Fast and contactless
- Works offline (once generated)
- One code per registration
- Can't be duplicated (unique crypto random)

### MongoDB
- Flexible schema for events
- Great for rapid development
- Azure CosmosDB compatible
- Easy to scale

## Next Steps for Frontend

Your frontend should:
1. Handle OAuth redirect and store JWT token
2. Display event list and details
3. Register button → Show QR code
4. QR scanner for team members (use library like html5-qrcode)
5. Display check-in confirmations
6. Admin dashboard for stats

## Questions?

- Review [README.md](README.md) for detailed docs
- Check [QUICKSTART.md](QUICKSTART.md) for setup
- See [API_TESTING.md](API_TESTING.md) for examples
- Check server logs for errors
