# SafeHer Backend

Backend for SafeHer (women safety MERN project) with live location sharing, JWT auth, email verification, and Socket.IO.

## Tech Stack

- **Node.js + Express** — REST API
- **MongoDB + Mongoose** — Data storage
- **Socket.IO** — Real-time location broadcasting
- **JWT** — Authentication
- **bcryptjs** — Password hashing
- **express-validator** — Input validation
- **nodemailer** — Email (verification, password reset)
- **multer** — File uploads (report attachments)

## Folder Structure

```
backend/
├── config/
│   ├── db.js          # MongoDB connection
│   └── email.js       # Nodemailer transport
├── controllers/
│   ├── authController.js
│   ├── locationController.js
│   ├── contactController.js
│   ├── reportController.js
│   ├── resourcesController.js
│   └── userController.js
├── middleware/
│   ├── authMiddleware.js   # JWT protect & optionalAuth
│   └── errorMiddleware.js  # Global error handler
├── models/
│   ├── User.js
│   ├── Location.js
│   ├── Contact.js
│   └── Report.js
├── routes/
│   ├── authRoutes.js
│   ├── locationRoutes.js
│   ├── contactRoutes.js
│   ├── reportRoutes.js
│   ├── resourcesRoutes.js
│   └── userRoutes.js
├── server.js
├── .env
├── .env.example
└── package.json
```

## Step-by-Step Setup

### 1. Install dependencies

```bash
cd backend
npm install
```

This installs: `express`, `mongoose`, `cors`, `dotenv`, `bcryptjs`, `jsonwebtoken`, `express-validator`, `nodemailer`, `multer`, `socket.io`, and `nodemon` (dev).

### 2. Environment variables

Copy the example env and set your values:

```bash
cp .env.example .env
```

Edit `.env`:

- **MONGO_URI** — MongoDB connection string (e.g. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or `mongodb://localhost:27017/safeher`).
- **JWT_SECRET** — Any long random string for signing JWTs.
- **FRONTEND_URL** — Frontend origin for CORS and email links (e.g. `http://127.0.0.1:5173`).
- **Email (optional)** — For verification and password reset, set `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`. For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833).

### 3. Run the server

```bash
npm run dev
```

Or production:

```bash
npm start
```

Server runs at `http://127.0.0.1:5002` by default (or `PORT` from `.env`). Socket.IO is on the same port.

### 4. Test with Postman

- **Health:** `GET http://127.0.0.1:5002` → `{ "success": true, "message": "SafeHer API running" }`.
- **Register:** `POST http://127.0.0.1:5002/api/auth/register`  
  Body (raw JSON): `{ "name": "Test User", "email": "test@example.com", "password": "Test1234" }`.
- **Login:** `POST http://127.0.0.1:5002/api/auth/login`  
  Body: `{ "email": "test@example.com", "password": "Test1234" }` → returns `token` and `user`.
- **Protected route:** `GET http://127.0.0.1:5002/api/users/profile`  
  Header: `Authorization: Bearer <token>`.
- **Save location:** `POST http://127.0.0.1:5002/api/location`  
  Header: `Authorization: Bearer <token>`, Body: `{ "latitude": 27.7172, "longitude": 85.324 }`.
- **Get resources:** `GET http://127.0.0.1:5002/api/resources` (no auth).

## API Endpoints Summary

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | No | Sign up (sends verification email if configured) |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/verify-email?token= | No | Verify email |
| POST | /api/auth/forgot-password | No | Send reset email |
| POST | /api/auth/reset-password | No | Reset password with token |
| GET | /api/auth/me | Yes | Current user |
| POST | /api/location | Yes | Save/update current user location |
| GET | /api/location/me | Yes | Get my last location |
| GET | /api/location/:userId | No | Get user's last location |
| GET/POST/PUT/DELETE | /api/contacts | Yes | CRUD trusted contacts |
| POST | /api/reports | Optional | Create report (anonymous allowed) |
| GET | /api/reports | Yes | My reports |
| GET | /api/resources | No | Self-defense & legal resources |
| GET/PUT | /api/users/profile | Yes | Get/update profile |
| PATCH | /api/users/settings | Yes | Notification/privacy settings |

## Socket.IO

- **Event (client → server):** `sendLocation` with `{ userId, latitude, longitude }`. Server saves to MongoDB and broadcasts.
- **Event (server → client):** `receiveLocation` with `{ userId, latitude, longitude, updatedAt }`.

Connect from frontend with `socket.io-client` to `http://127.0.0.1:5002`.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- JWT is validated on protected routes via `Authorization: Bearer <token>`.
- Input validation on auth and key endpoints via express-validator.
- CORS is restricted to `FRONTEND_URL` in production.
