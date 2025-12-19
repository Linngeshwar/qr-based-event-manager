# System Flow Diagrams

## 1. User Authentication Flow

```
┌─────────┐                                    ┌──────────────┐
│ User    │                                    │ Google OAuth │
└────┬────┘                                    └──────┬───────┘
     │                                                │
     │  1. Click "Login with Google"                 │
     ├──────────────────────────────────────────────►│
     │                                                │
     │  2. Redirect to Google Login                  │
     │◄───────────────────────────────────────────────┤
     │                                                │
     │  3. User enters credentials                   │
     ├──────────────────────────────────────────────►│
     │                                                │
┌────┴────┐                                    ┌─────▼─────┐
│ Backend │◄───4. Google sends user data──────┤  Google   │
└────┬────┘                                    └───────────┘
     │
     │  5. Check if user exists in MongoDB
     │  6. Create/Update user record
     │  7. Generate JWT token
     │
     │  8. Redirect to frontend with token
     │  (http://frontend.com/auth/success?token=xyz)
     │
┌────▼────┐
│Frontend │
│stores   │
│JWT token│
└─────────┘
```

## 2. Event Registration Flow

```
┌─────────┐                  ┌──────────┐                  ┌──────────┐
│  User   │                  │ Backend  │                  │ MongoDB  │
└────┬────┘                  └────┬─────┘                  └────┬─────┘
     │                            │                             │
     │ POST /api/registrations    │                             │
     │ {eventId}                  │                             │
     │ + JWT token                │                             │
     ├───────────────────────────►│                             │
     │                            │                             │
     │                            │  1. Verify JWT              │
     │                            │                             │
     │                            │  2. Check event exists      │
     │                            ├────────────────────────────►│
     │                            │◄────────────────────────────┤
     │                            │                             │
     │                            │  3. Check capacity          │
     │                            │                             │
     │                            │  4. Check duplicate reg     │
     │                            ├────────────────────────────►│
     │                            │◄────────────────────────────┤
     │                            │                             │
     │                            │  5. Generate unique QR      │
     │                            │     crypto.randomBytes()    │
     │                            │                             │
     │                            │  6. Create QR image         │
     │                            │     QRCode.toDataURL()      │
     │                            │                             │
     │                            │  7. Save Registration       │
     │                            ├────────────────────────────►│
     │                            │◄────────────────────────────┤
     │                            │                             │
     │ Return Registration        │                             │
     │ + QR Code (base64)         │                             │
     │◄───────────────────────────┤                             │
     │                            │                             │
┌────▼────┐                       │                             │
│ Display │                       │                             │
│QR Code  │                       │                             │
└─────────┘                       │                             │
```

## 3. Building Check-in Flow (Registration Team)

```
┌──────────────┐         ┌──────────┐         ┌──────────┐
│Registration  │         │ Backend  │         │ MongoDB  │
│   Team       │         │          │         │          │
└──────┬───────┘         └────┬─────┘         └────┬─────┘
       │                      │                     │
       │ Scan QR Code         │                     │
       │ "a1b2c3d4e5f6..."    │                     │
       │                      │                     │
       │ POST /api/checkin/   │                     │
       │      building        │                     │
       │ + JWT (team member)  │                     │
       ├─────────────────────►│                     │
       │                      │                     │
       │                      │ 1. Verify JWT       │
       │                      │    Check role       │
       │                      │                     │
       │                      │ 2. Find Registration│
       │                      │    by QR code       │
       │                      ├────────────────────►│
       │                      │◄────────────────────┤
       │                      │ Registration found  │
       │                      │                     │
       │                      │ 3. Get linked User  │
       │                      ├────────────────────►│
       │                      │◄────────────────────┤
       │                      │ User data           │
       │                      │                     │
       │                      │ 4. Check if already │
       │                      │    checked in       │
       │                      │                     │
       │                      │ 5. Update User:     │
       │                      │    checkedIn = true │
       │                      │    checkInTime = now│
       │                      ├────────────────────►│
       │                      │◄────────────────────┤
       │                      │                     │
       │ ✅ Success Response  │                     │
       │ User: "John Doe"     │                     │
       │ Event: "AI Workshop" │                     │
       │ Time: 9:45 AM        │                     │
       │◄─────────────────────┤                     │
       │                      │                     │
┌──────▼───────┐              │                     │
│ Green screen │              │                     │
│"User checked │              │                     │
│ in! Welcome!"│              │                     │
└──────────────┘              │                     │
```

## 4. Session Check-in Flow (Event Team)

```
┌──────────────┐         ┌──────────┐         ┌──────────┐
│  Event Team  │         │ Backend  │         │ MongoDB  │
│(Session Room)│         │          │         │          │
└──────┬───────┘         └────┬─────┘         └────┬─────┘
       │                      │                     │
       │ Scan QR Code         │                     │
       │ "a1b2c3d4e5f6..."    │                     │
       │                      │                     │
       │ POST /api/checkin/   │                     │
       │      session         │                     │
       │ + JWT (event team)   │                     │
       ├─────────────────────►│                     │
       │                      │                     │
       │                      │ 1. Verify JWT       │
       │                      │    Check role       │
       │                      │                     │
       │                      │ 2. Find Registration│
       │                      │    by QR code       │
       │                      ├────────────────────►│
       │                      │◄────────────────────┤
       │                      │ Registration +      │
       │                      │ User + Event        │
       │                      │                     │
       │                      │ 3. Validate:        │
       │                      │    - User checked   │
       │                      │      into building? │
       │                      │    ❌ NO            │
       │ ❌ Error Response    │                     │
       │ "User must check in  │                     │
       │  at entrance first"  │                     │
       │◄─────────────────────┤                     │
       │                      │                     │
       │                      │    - Already        │
       │                      │      attended?      │
       │                      │                     │
       │                      │ 4. Update           │
       │                      │    Registration:    │
       │                      │    attended = true  │
       │                      │    attendanceTime   │
       │                      │    status='attended'│
       │                      ├────────────────────►│
       │                      │◄────────────────────┤
       │                      │                     │
       │ ✅ Success Response  │                     │
       │ User: "Jane Smith"   │                     │
       │ Session: "AI Talk"   │                     │
       │ Time: 10:15 AM       │                     │
       │◄─────────────────────┤                     │
       │                      │                     │
┌──────▼───────┐              │                     │
│ Green screen │              │                     │
│"Attendance   │              │                     │
│  marked!"    │              │                     │
└──────────────┘              │                     │
```

## 5. Data Relationships

```
┌─────────────────────┐
│       User          │
│─────────────────────│
│ _id                 │
│ googleId            │◄─────┐
│ email               │      │
│ name                │      │
│ checkedIn (boolean) │      │ ONE user has
│ checkInTime         │      │ MANY registrations
│ role                │      │
└─────────────────────┘      │
                             │
                             │
                    ┌────────┴───────────┐
                    │   Registration     │
                    │────────────────────│
                    │ _id                │
                    │ user (ref)         │
                    │ event (ref)        │─────┐
                    │ qrCode (unique)    │     │
                    │ qrCodeImage        │     │
                    │ attended (boolean) │     │ MANY registrations
                    │ attendanceTime     │     │ for ONE event
                    │ status             │     │
                    └────────────────────┘     │
                                               │
                                               │
                                      ┌────────▼────────┐
                                      │     Event       │
                                      │─────────────────│
                                      │ _id             │
                                      │ title           │
                                      │ date            │
                                      │ venue           │
                                      │ capacity        │
                                      │ currentRegs     │
                                      │ status          │
                                      └─────────────────┘
```

## 6. Complete System Architecture

```
                              ┌─────────────────┐
                              │   Google OAuth  │
                              │   Servers       │
                              └────────┬────────┘
                                       │
                          OAuth flow   │   User verification
                                       │
┌──────────────┐                ┌─────▼─────────┐                 ┌───────────┐
│              │                │               │                 │           │
│   Frontend   │◄──────────────►│    Backend    │◄───────────────►│  MongoDB  │
│   (React/    │   REST API     │   (Express)   │   Queries &     │ (Database)│
│    Vue/      │   + JWT token  │               │   Updates       │           │
│    Angular)  │                │               │                 │           │
│              │                │   - Auth      │                 │  - Users  │
└──────┬───────┘                │   - Events    │                 │  - Events │
       │                        │   - Register  │                 │  - Regs   │
       │                        │   - Check-in  │                 └───────────┘
       │                        └───────────────┘
       │                                
       │ QR Code Scanner                        
       │ (for team members)                     
       │
┌──────▼────────────────┐
│                       │
│   Mobile/Tablet       │
│   QR Scanner App      │
│                       │
│  - Registration Team  │
│  - Event Team         │
│                       │
└───────────────────────┘
```

## 7. Typical Event Day Timeline

```
Time          Action                                  System Updates
─────────────────────────────────────────────────────────────────────
08:00 AM      Event Team arrives, logs in            Role verification

09:00 AM      Building opens                         System ready
              Registration Team at entrance           

09:15 AM      First attendee arrives                 User.checkedIn = true
              Shows QR → Scanned                     User.checkInTime = 09:15

09:30 AM      Attendee goes to Session Room         Registration.attended = true
              Shows QR → Scanned                     Registration.attendanceTime = 09:30

09:45 AM      More attendees arrive & check in      Multiple User updates

10:00 AM      Session starts                        Event.status = 'ongoing'

11:30 AM      Session ends                          Stats calculated

12:00 PM      Admin views dashboard                 Fetch stats:
                                                     - Building check-ins: 45
                                                     - Session attendance: 42
                                                     - Attendance rate: 93%
```

## 8. Error Handling Flow

```
┌─────────────┐
│   Request   │
└──────┬──────┘
       │
       ▼
   ┌───────────────┐
   │ JWT Valid?    │────NO───► 401 Unauthorized
   └───────┬───────┘
           │ YES
           ▼
   ┌───────────────┐
   │ Correct Role? │────NO───► 403 Forbidden
   └───────┬───────┘
           │ YES
           ▼
   ┌───────────────┐
   │ Data Valid?   │────NO───► 400 Bad Request
   └───────┬───────┘
           │ YES
           ▼
   ┌───────────────┐
   │ Resource      │────NO───► 404 Not Found
   │ Exists?       │
   └───────┬───────┘
           │ YES
           ▼
   ┌───────────────┐
   │ Business      │────NO───► 400 Bad Request
   │ Logic Valid?  │           (e.g., "Event full")
   └───────┬───────┘
           │ YES
           ▼
   ┌───────────────┐
   │ Process       │────ERROR──► 500 Internal Error
   │ Request       │
   └───────┬───────┘
           │ SUCCESS
           ▼
   ┌───────────────┐
   │ 200 OK        │
   │ 201 Created   │
   └───────────────┘
```

## 9. Security Layers

```
┌─────────────────────────────────────────────────┐
│                  Request                        │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│ Layer 1: CORS                                   │
│ - Check origin allowed                          │
│ - Reject if not in whitelist                    │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│ Layer 2: JWT Verification                       │
│ - Token present?                                │
│ - Token valid?                                  │
│ - Token not expired?                            │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│ Layer 3: User Verification                      │
│ - User exists in database?                      │
│ - User account active?                          │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│ Layer 4: Role Authorization                     │
│ - User has required role?                       │
│ - (user, admin, team member)                    │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│ Layer 5: Resource Authorization                 │
│ - User owns this resource? (for edits/deletes)  │
│ - User has permission to access?                │
└─────────────────┬───────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────┐
│              Process Request                    │
└─────────────────────────────────────────────────┘
```
