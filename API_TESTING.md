# API Testing Guide

This guide provides complete API testing instructions with pre-seeded test data.

## Prerequisites

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Set up environment variables** (`.env` file):

   ```
   MONGODB_URI=mongodb://localhost:27017/digital-event-manager
   FRONTEND_URL=http://localhost:3000
   JWT_SECRET=your-secret-key
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
   ```

3. **Seed the database:**

   ```bash
   node seed.js
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

Server runs on: **http://localhost:5000**

---

## Seeded Test Data

### Test Accounts (Use with Google OAuth)

| Role              | Email                                | Name              |
| ----------------- | ------------------------------------ | ----------------- |
| Admin             | `llinngeswarb.cs2023@citchennai.net` | Lingeswar B       |
| Admin             | `admin@test.com`                     | Admin User        |
| Registration Team | `staff@test.com`                     | Registration Team |
| Event Team        | `event@test.com`                     | Event Team        |
| User              | `john@test.com`                      | John Doe          |
| User              | `jane@test.com`                      | Jane Smith        |
| User              | `mike@test.com`                      | Mike Johnson      |

### Pre-created Events

1. **Tech Conference 2026** - March 15, 2026 (Main Convention Center)
2. **AI & Machine Learning Workshop** - April 10, 2026 (Tech Hub)
3. **Web Development Panel** - May 20, 2026 (University Auditorium)
4. **Cybersecurity Networking Event** - June 5, 2026 (Tech Park)
5. **Cloud Computing Workshop** - July 12, 2026 (Innovation Center)

### Pre-created Registrations

- Event 1 (Tech Conference): 5 registrations
- Event 2 (AI Workshop): 3 registrations
- Event 3 (Web Panel): 2 registrations

---

## API Endpoints

### 1. Authentication

#### Login with Google

```
GET http://localhost:5000/auth/google
```

Opens Google OAuth flow. After success, redirects to:

```
http://localhost:3000/auth/success?token=YOUR_JWT_TOKEN
```

**Copy the JWT token** for use in subsequent requests as:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

#### Get Current User

```bash
curl http://localhost:5000/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Logout

```bash
curl -X POST http://localhost:5000/auth/logout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 2. Events API

#### Get All Events (Public)

```bash
curl http://localhost:5000/api/events
```

**With filters:**

```bash
# Filter by status
curl "http://localhost:5000/api/events?status=upcoming"

# Filter by event type
curl "http://localhost:5000/api/events?eventType=workshop"
```

#### Get Single Event (Public)

```bash
curl http://localhost:5000/api/events/EVENT_ID
```

#### Create Event (Admin Only)

```bash
curl -X POST http://localhost:5000/api/events \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "DevOps Masterclass",
    "description": "Learn CI/CD, Docker, and Kubernetes",
    "date": "2026-08-20",
    "startTime": "10:00",
    "endTime": "16:00",
    "venue": "Tech Lab, Building C",
    "capacity": 30,
    "eventType": "workshop",
    "status": "upcoming"
  }'
```

#### Update Event (Admin Only)

```bash
curl -X PUT http://localhost:5000/api/events/EVENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "capacity": 40,
    "status": "upcoming"
  }'
```

#### Delete Event (Admin Only)

```bash
curl -X DELETE http://localhost:5000/api/events/EVENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 3. Registrations API

#### Register for Event

```bash
curl -X POST http://localhost:5000/api/registrations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "eventId": "EVENT_ID"
  }'
```

**Response includes:**

- Registration details
- QR code (base64 image)
- Registration code

#### Get My Registrations

```bash
curl http://localhost:5000/api/registrations/my-registrations \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Single Registration

```bash
curl http://localhost:5000/api/registrations/REGISTRATION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Cancel Registration

```bash
curl -X DELETE http://localhost:5000/api/registrations/REGISTRATION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Event Registrations (Admin/Event Team)
```bash
curl http://localhost:5000/api/registrations/event/EVENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### 4. Check-in API

#### Unified Check-in (Building or Session)

```bash
# Building check-in
curl -X POST http://localhost:5000/api/checkin \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "qrCode": "QR_CODE_FROM_REGISTRATION",
    "checkInType": "building"
  }'

# Session check-in
curl -X POST http://localhost:5000/api/checkin \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "qrCode": "QR_CODE_FROM_REGISTRATION",
    "checkInType": "session"
  }'
```

**Permissions:**

- Building check-in: `admin`, `registration-team`
- Session check-in: `admin`, `event-team`

#### Get Building Check-in Status (Admin/Registration Team)

```bash
curl http://localhost:5000/api/checkin/building-status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Event Attendance (Admin/Event Team)

```bash
curl http://localhost:5000/api/checkin/event/EVENT_ID/attendance \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Verify QR Code (Preview - No Check-in)
```bash
curl http://localhost:5000/api/checkin/verify/QR_CODE_HEX \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get Building Check-in Statistics (Admin Only)
```bash
curl http://localhost:5000/api/checkin/stats/building \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 7,
    "checkedInUsers": 5,
    "checkedInPercentage": "71.43%"
  }
}
```

#### Get Event Attendance Statistics (Admin Only)
```bash
curl http://localhost:5000/api/checkin/stats/event/EVENT_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRegistrations": 10,
    "attended": 7,
    "notAttended": 3,
    "attendanceRate": "70.00%"
  }
}
```

---

### 5. Users API

#### Get Current User Profile

```bash
curl http://localhost:5000/api/users/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Get All Users (Admin Only)

```bash
curl http://localhost:5000/api/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### Update User Role (Admin Only)

```bash
curl -X PUT http://localhost:5000/api/users/USER_ID/role \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "event-team"
  }'
```

**Valid roles:**

- `user` (default)
- `admin`
- `registration-team`
- `event-team`

---

## Testing Workflow

### Scenario 1: User Registration Flow

1. **Login as user** (john@test.com)
2. **Get all events:**
   ```bash
   curl http://localhost:5000/api/events
   ```
3. **Register for an event** (copy EVENT_ID from response)
4. **View your registrations** (note the QR code)

### Scenario 2: Building Check-in

1. **Login as registration team** (staff@test.com)
2. **Scan QR code** from user's registration
3. **Perform building check-in:**
   ```bash
   curl -X POST http://localhost:5000/api/checkin \
     -H "Authorization: Bearer TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"qrCode": "USER_QR_CODE", "checkInType": "building"}'
   ```
4. **Check building status:**
   ```bash
   curl http://localhost:5000/api/checkin/building-status \
     -H "Authorization: Bearer TOKEN"
   ```

### Scenario 3: Session Check-in

1. **Login as event team** (event@test.com)
2. **Get event attendees:**
   ```bash
   curl http://localhost:5000/api/registrations/event/EVENT_ID \
     -H "Authorization: Bearer TOKEN"
   ```
3. **Perform session check-in:**
   ```bash
   curl -X POST http://localhost:5000/api/checkin \
     -H "Authorization: Bearer TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"qrCode": "USER_QR_CODE", "checkInType": "session"}'
   ```

### Scenario 4: Admin Operations

1. **Login as admin** (llinngeswarb.cs2023@citchennai.net or admin@test.com)
2. **Create new event**
3. **View all users**
4. **Update user roles**
5. **View event attendance statistics**

---

## Response Format

All API responses follow this format:

```json
{
  "success": true,
  "data": {
    /* response data */
  },
  "message": "Optional message",
  "count": 0 // For list endpoints
}
```

**Error response:**

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

---

## Notes

- **Port:** Server runs on `http://localhost:5000`
- **QR Codes:** Generated automatically on registration
- **Permissions:** Endpoints are protected by role-based middleware
- **Token:** JWT token expires based on `JWT_SECRET` configuration
- **Check-in Types:**
  - `building` - One-time building entry
  - `session` - Per-event session attendance

---

## Troubleshooting

**Cannot authenticate:**

- Verify Google OAuth credentials in `.env`
- Check callback URL matches Google Console settings

**Events not showing:**

- Run `node seed.js` to populate test data
- Check MongoDB connection

**Permission denied:**

- Verify user role in database
- Admin can update roles via `/api/users/:id/role`

**QR code not working:**

- Ensure QR code data matches registration
- Check registration status is not `cancelled`

Then check in a user:

```bash
curl -X POST http://localhost:3000/api/checkin/building \
  -H "Authorization: Bearer TEAM_MEMBER_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "qrCode": "QR_CODE_FROM_REGISTRATION"
  }'
```

### 7. Session Check-in (Event Team)

First, update a user to be event team:

```javascript
db.users.updateOne(
  { email: "event-team@gmail.com" },
  { $set: { role: "event-team" } }
);
```

Then check in to session:

```bash
curl -X POST http://localhost:3000/api/checkin/session \
  -H "Authorization: Bearer EVENT_TEAM_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "qrCode": "QR_CODE_FROM_REGISTRATION"
  }'
```

### 8. Get Statistics

Building stats:

```bash
curl http://localhost:3000/api/checkin/stats/building \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

Event stats:

```bash
curl http://localhost:3000/api/checkin/stats/event/EVENT_ID \
  -H "Authorization: Bearer ADMIN_JWT_TOKEN"
```

## Quick MongoDB Queries

### View all users

```javascript
db.users.find().pretty();
```

### View all events

```javascript
db.events.find().pretty();
```

### View all registrations

```javascript
db.registrations.find().pretty();
```

### Count checked-in users

```javascript
db.users.countDocuments({ checkedIn: true });
```

### Count attended sessions for an event

```javascript
db.registrations.countDocuments({
  event: ObjectId("EVENT_ID"),
  attended: true,
});
```

## Postman Collection

Import the following environment variables in Postman:

- `baseUrl`: http://localhost:3000
- `token`: Your JWT token after login
- `eventId`: Event ID after creation
- `qrCode`: QR code from registration

## Common Issues

### 1. MongoDB Connection Error

- Make sure MongoDB is running
- Check MONGODB_URI in .env

### 2. Google OAuth Error

- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Check redirect URI matches Google Console

### 3. JWT Token Invalid

- Token might be expired (default 7 days)
- Re-authenticate to get new token

### 4. Permission Denied

- Check user role in database
- Ensure correct Authorization header format: "Bearer {token}"
