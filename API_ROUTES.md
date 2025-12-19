# Complete API Routes Reference

## Base URL
```
http://localhost:5000
```

## Authentication Routes (`/auth`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/auth/google` | No | Initiate Google OAuth login |
| GET | `/auth/google/callback` | No | Google OAuth callback (auto-handled) |
| GET | `/auth/success` | No | Success message page |
| GET | `/auth/failure` | No | Failure message page |

---

## User Routes (`/api/users`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | `/api/users/me` | Yes | Any | Get current user profile with registrations |
| GET | `/api/users` | Yes | admin | Get all users |
| PUT | `/api/users/:id/role` | Yes | admin | Update user role |

---

## Event Routes (`/api/events`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | `/api/events` | No | - | Get all events (supports ?status= and ?eventType= filters) |
| GET | `/api/events/:id` | No | - | Get single event by ID |
| POST | `/api/events` | Yes | admin | Create new event |
| PUT | `/api/events/:id` | Yes | admin | Update event |
| DELETE | `/api/events/:id` | Yes | admin | Delete event |

**Event Filters:**
- `?status=upcoming|ongoing|completed|cancelled`
- `?eventType=workshop|talk|panel|networking`

---

## Registration Routes (`/api/registrations`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | `/api/registrations` | Yes | Any | Register for an event (generates QR code) |
| GET | `/api/registrations/my-registrations` | Yes | Any | Get current user's registrations |
| GET | `/api/registrations/:id` | Yes | Any | Get single registration (with QR code) |
| GET | `/api/registrations/event/:eventId` | Yes | admin, event-team | Get all registrations for specific event |
| DELETE | `/api/registrations/:id` | Yes | Any | Cancel registration |

---

## Check-in Routes (`/api/checkin`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | `/api/checkin` | Yes | admin, registration-team, event-team | Unified check-in (building or session) |
| GET | `/api/checkin/building-status` | Yes | admin, registration-team | Get all users' building check-in status |
| GET | `/api/checkin/event/:eventId/attendance` | Yes | admin, event-team | Get attendance for specific event |
| GET | `/api/checkin/verify/:qrCode` | Yes | admin, registration-team, event-team | Verify QR code without checking in |
| GET | `/api/checkin/stats/building` | Yes | admin | Get building check-in statistics |
| GET | `/api/checkin/stats/event/:eventId` | Yes | admin | Get event attendance statistics |

**Check-in Types:**
- `building` - One-time building entry check-in
- `session` - Per-event session attendance

---

## Request/Response Examples

### Register for Event
```bash
POST /api/registrations
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "676312abc..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "user": { "name": "John Doe", "email": "john@test.com" },
    "event": { "title": "Tech Conference", "date": "2026-03-15" },
    "qrCode": "a1b2c3d4...",
    "qrCodeImage": "data:image/png;base64,...",
    "registrationStatus": "registered",
    "attended": false
  }
}
```

### Unified Check-in
```bash
POST /api/checkin
Authorization: Bearer <token>
Content-Type: application/json

{
  "qrCode": "a1b2c3d4e5f6...",
  "checkInType": "building"  // or "session"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "John Doe successfully checked in to building",
  "data": {
    "user": { "name": "John Doe", "email": "john@test.com" },
    "event": { "title": "Tech Conference", "date": "2026-03-15" },
    "timestamp": "2025-12-18T10:30:00.000Z"
  }
}
```

**Already Checked-in Response:**
```json
{
  "success": true,
  "alreadyCheckedIn": true,
  "message": "John Doe already checked in to building at 12/18/2025, 10:30:00 AM",
  "data": { ... }
}
```

### Create Event
```bash
POST /api/events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "DevOps Workshop",
  "description": "Learn CI/CD pipelines",
  "date": "2026-08-20",
  "startTime": "10:00",
  "endTime": "16:00",
  "venue": "Tech Lab, Building C",
  "capacity": 30,
  "eventType": "workshop",
  "status": "upcoming"
}
```

### Update User Role
```bash
PUT /api/users/USER_ID/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "registration-team"
}
```

**Valid Roles:**
- `user` - Regular user
- `admin` - Full access
- `registration-team` - Building check-in access
- `event-team` - Session check-in access

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Role-Based Access Control

| Feature | user | registration-team | event-team | admin |
|---------|------|-------------------|------------|-------|
| Browse Events | ✓ | ✓ | ✓ | ✓ |
| Register for Events | ✓ | ✓ | ✓ | ✓ |
| View Own Registrations | ✓ | ✓ | ✓ | ✓ |
| Building Check-in | ✗ | ✓ | ✗ | ✓ |
| Session Check-in | ✗ | ✗ | ✓ | ✓ |
| View Event Registrations | ✗ | ✗ | ✓ | ✓ |
| View Building Status | ✗ | ✓ | ✗ | ✓ |
| Create/Edit/Delete Events | ✗ | ✗ | ✗ | ✓ |
| Manage Users | ✗ | ✗ | ✗ | ✓ |
| View Statistics | ✗ | ✗ | ✗ | ✓ |

---

## Quick Reference - Frontend API Calls

**User Dashboard (`app.js`):**
- `GET /api/users/me` - Load user profile
- `GET /api/events` - List events
- `GET /api/events/:id` - Event details
- `POST /api/registrations` - Register
- `GET /api/registrations/my-registrations` - My registrations
- `GET /api/registrations/:id` - Get QR code
- `DELETE /api/registrations/:id` - Cancel registration

**Admin Panel (`admin.js`):**
- `GET /api/users/me` - Check admin status
- `GET /api/events` - List events
- `GET /api/users` - List users
- `POST /api/checkin` - Perform check-in
- `GET /api/checkin/building-status` - Building check-ins
- `GET /api/checkin/event/:id/attendance` - Event attendance
- `GET /api/registrations/event/:id` - Event registrations
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `PUT /api/users/:id/role` - Change user role

---

## Testing with cURL

**Get JWT Token:**
1. Login via browser: `http://localhost:5000/auth/google`
2. After redirect, copy token from URL: `?token=YOUR_JWT_TOKEN`
3. Use in subsequent requests

**Example Test Flow:**
```bash
# 1. Get all events (public)
curl http://localhost:5000/api/events

# 2. Register for event (requires auth)
curl -X POST http://localhost:5000/api/registrations \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"eventId": "EVENT_ID"}'

# 3. View my registrations
curl http://localhost:5000/api/registrations/my-registrations \
  -H "Authorization: Bearer YOUR_TOKEN"

# 4. Check-in (admin/team only)
curl -X POST http://localhost:5000/api/checkin \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"qrCode": "QR_CODE", "checkInType": "building"}'
```

---

## Notes

- All authenticated requests require `Authorization: Bearer <JWT_TOKEN>` header
- QR codes are 32-character hex strings (e.g., `a1b2c3d4e5f6...`)
- QR code images are returned as base64 data URLs
- Timestamps are in ISO 8601 format (UTC)
- Duplicate check-ins return success with `alreadyCheckedIn: true`
- Cancelled registrations remain in database with status `cancelled`
