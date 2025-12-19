# Digital Event Manager Backend

A comprehensive event management system with Google OAuth authentication, JWT tokens, QR code generation, and dual check-in system for tracking building entry and session attendance.

## 🎯 System Overview

This backend handles the complete event lifecycle:

1. **Authentication**: Users log in via Google OAuth
2. **Token Management**: Server issues JWT tokens for secure API access
3. **Event Registration**: Users register for events and receive unique QR codes
4. **Dual Check-in System**:
   - **Registration Team** (Building Entrance): Scans QR codes to mark users as arrived at the building
   - **Event Team** (Session Rooms): Scans QR codes to confirm attendance at specific sessions

## 🏗️ Architecture

- **Authentication**: Google OAuth 2.0 + JWT
- **Database**: MongoDB (Azure CosmosDB compatible)
- **Hosting**: Azure-ready
- **QR Codes**: Generated for each event registration

## 📦 Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Configure your `.env` file with:
   - MongoDB connection string
   - Google OAuth credentials
   - JWT secret
   - Frontend URL

## 🔧 Configuration

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/auth/google/callback`
6. Copy Client ID and Client Secret to `.env`

### MongoDB Setup

**Local MongoDB:**
```
MONGODB_URI=mongodb://localhost:27017/event-manager
```

**Azure CosmosDB:**
```
MONGODB_URI=mongodb://<username>:<password>@<host>:10255/<database>?ssl=true&replicaSet=globaldb
```

## 🚀 Running the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## 📡 API Endpoints

### Authentication Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/auth/google` | Initiate Google OAuth login | Public |
| GET | `/auth/google/callback` | OAuth callback (returns JWT) | Public |
| GET | `/api/profile` | Get current user profile | Private |

### Event Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/events` | Get all events | Public |
| GET | `/api/events/:id` | Get single event | Public |
| POST | `/api/events` | Create new event | Admin |
| PUT | `/api/events/:id` | Update event | Admin |
| DELETE | `/api/events/:id` | Delete event | Admin |

### Registration Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/registrations` | Register for event (generates QR) | Private |
| GET | `/api/registrations/my-registrations` | Get user's registrations | Private |
| GET | `/api/registrations/:id` | Get registration with QR code | Private |
| DELETE | `/api/registrations/:id` | Cancel registration | Private |

### Check-in Routes

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/checkin/building` | Check-in at building entrance | Registration Team |
| POST | `/api/checkin/session` | Check-in at session | Event Team |
| GET | `/api/checkin/verify/:qrCode` | Verify QR code | Team Members |
| GET | `/api/checkin/stats/building` | Building check-in stats | Admin |
| GET | `/api/checkin/stats/event/:eventId` | Event attendance stats | Admin |

## 🔐 Authentication Flow

1. User clicks "Login with Google" on frontend
2. Frontend redirects to `/auth/google`
3. User authenticates with Google
4. Google redirects to `/auth/google/callback`
5. Backend creates/updates user in MongoDB
6. Backend generates JWT token
7. Backend redirects to frontend with token: `${FRONTEND_URL}/auth/success?token={JWT}`
8. Frontend stores token and uses it in Authorization header: `Bearer {JWT}`

## 🎫 QR Code Flow

### Registration
1. User registers for event via `/api/registrations`
2. System generates unique QR code
3. QR code stored as base64 image
4. User can view/download QR code

### Building Check-in (Registration Team)
1. Scan QR code at entrance
2. POST to `/api/checkin/building` with QR code data
3. System marks user's `checkedIn` status as `true`
4. Updates `checkInTime` in User model

### Session Check-in (Event Team)
1. Scan QR code at session room
2. POST to `/api/checkin/session` with QR code data
3. System verifies user is checked in to building first
4. Marks registration's `attended` status as `true`
5. Updates `attendanceTime` in Registration model

## 👥 User Roles

- **user**: Regular attendee (can register for events)
- **admin**: Full access (manage events, view stats)
- **registration-team**: Can check-in users at building entrance
- **event-team**: Can check-in users at specific sessions

## 📊 Data Models

### User
- Google OAuth data (googleId, email, name, picture)
- Building check-in status (`checkedIn`, `checkInTime`)
- Role

### Event
- Event details (title, description, date, venue)
- Capacity tracking
- Status (upcoming, ongoing, completed)

### Registration
- Links User to Event
- Unique QR code
- Session attendance status (`attended`, `attendanceTime`)

## 🌐 Deployment to Azure

1. Create Azure Web App
2. Set environment variables in Azure Portal
3. Configure MongoDB connection (Azure CosmosDB)
4. Deploy code:
```bash
az webapp up --name your-app-name --resource-group your-resource-group
```

## 🔒 Security Features

- JWT authentication for API access
- Google OAuth for secure login
- Role-based access control
- CORS configuration
- Environment variable protection

## 📝 Example Requests

### Register for Event
```bash
curl -X POST http://localhost:3000/api/registrations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"eventId": "EVENT_ID"}'
```

### Building Check-in
```bash
curl -X POST http://localhost:3000/api/checkin/building \
  -H "Authorization: Bearer TEAM_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"qrCode": "SCANNED_QR_CODE"}'
```

### Session Check-in
```bash
curl -X POST http://localhost:3000/api/checkin/session \
  -H "Authorization: Bearer TEAM_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"qrCode": "SCANNED_QR_CODE"}'
```

## 🛠️ Development

- Uses Nodemon for auto-reload
- MongoDB connection with retry logic
- Error handling middleware
- Request logging

## 📄 License

ISC
