# AI Lost & Found — "Find What Matters. Faster."

A complete, real-world, production-ready MERN stack application featuring multi-signal AI item matching (Image, Text, Location, Time, Attributes), secure ownership verification, claim management, safe item-bound messaging, real-time notification tracking, admin moderation, and database analytics.

---

## 🌟 Application Features

### 🔍 Multi-Signal AI Matching Engine
- **Image Visual Similarity (35%)**: Vision API integration support (OpenAI CLIP/Vision) with a deterministic fallback perceptual feature extraction engine.
- **Semantic Text Matching (25%)**: Tokenization, TF-IDF keyword extraction, and synonym mapping for descriptions.
- **Geographic Proximity (20%)**: Haversine formula distance scoring with configurable decay radius.
- **Temporal Proximity (10%)**: Proximity decay scoring calculated between lost and found date/time windows.
- **Structured Attribute Matching (10%)**: Direct match scoring across category, brand, model, color, material, condition.
- **Natural Language Explanations**: Generates factor explanations ("✓ High visual similarity", "✓ Category exact match", "✓ Nearby location (1.8 km apart)").

### 🛡️ Security, Privacy & Ownership Verification
- **Hidden Verification Questions**: Finders set private verification questions (e.g., lock screen wallpaper or engraved initials).
- **Abuse Prevention**: Rate-limited verification attempts (`MAX_VERIFICATION_ATTEMPTS`) to prevent brute-forcing.
- **Approximate Location Privacy**: Public UI displays neighborhood landmarks, concealing precise coordinates until authorized.
- **Safe In-App Messaging**: Item/claim-bound messaging without exposing personal phone numbers or email addresses.

### 📊 Admin Moderation & MongoDB Aggregations
- **Live Statistics**: Real MongoDB database aggregation metrics (Matching Success Rate, Avg Confidence Score, Confidence Level Distribution).
- **User Management**: Search users and toggle account suspension/restoration.
- **Content Moderation**: Review user-flagged listings and claims with audit logging.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, Leaflet Maps, React Router DOM, Context API.
- **Backend**: Node.js, Express.js, Mongoose, JWT, bcryptjs, Helmet, CORS, Multer, Cloudinary SDK, Morgan.
- **Database**: MongoDB / Mongoose (with embedded `mongodb-memory-server` fallback for local dev).

---

## 📁 Project Structure

```
AI-Lost-and-Found/
├── client/
│   ├── src/
│   │   ├── components/       # Reusable UI (Navbar, Footer, ItemCard, MatchCard, MatchScore, LocationPicker, MapView)
│   │   ├── context/          # AuthContext, NotificationContext
│   │   ├── pages/            # Home, Discovery, ItemDetails, ReportLost, ReportFound, MatchDashboard, MatchDetails, MyClaims, Messages, Notifications, Profile, Login, Register, AdminDashboard, AdminUsers, AdminReports
│   │   ├── services/         # Axios API interceptor
│   │   ├── App.jsx           # Router configuration
│   │   └── main.jsx          # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/               # db.js (MongoDB connection with MongoMemoryServer fallback)
│   ├── controllers/          # Auth, LostItem, FoundItem, Match, Claim, Notification, Chat, Report, Admin
│   ├── middleware/           # authMiddleware, roleMiddleware, errorMiddleware
│   ├── models/               # User, UserProfile, LostItem, FoundItem, Match, Claim, Notification, Conversation, Message, Report, AuditLog
│   ├── routes/               # API endpoint routes
│   ├── services/
│   │   ├── matching/         # Image, Text, Location (Haversine), Time, Attribute & Confidence Services
│   │   ├── verification/     # Verification Service
│   │   └── upload/           # Cloudinary / Local Disk Upload Service
│   ├── seed/                 # Database seeder script
│   ├── tests/                # Integration test script
│   ├── app.js
│   ├── server.js
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

---

## 🔑 Quick Demo Login Credentials

Once the database is seeded (`npm run seed`), you can log in using these accounts or click the **Quick Demo Login Shortcuts** on the Login page:

| Role | Email | Password |
|---|---|---|
| **Standard User (Owner)** | `john@example.com` | `Password@123` |
| **Finder User** | `jane@example.com` | `Password@123` |
| **Platform Administrator** | `admin@ailostfound.com` | `Admin@123456` |

---

## 🚀 How to Run Locally

### 1. Clone & Setup
```bash
# Install dependencies for root, server, and client
npm run setup
```

### 2. Configure Environment Variables
Copy `.env.example` to `server/.env`:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/ai_lost_found
JWT_SECRET=super_secret_jwt_key_ai_lost_found_2026
```

### 3. Seed Database
```bash
npm run seed
```

### 4. Start Development Servers
```bash
npm run dev
```
- Frontend runs on `http://localhost:5173`
- Backend API runs on `http://localhost:5000`

---

## 📡 API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Authenticate user & get JWT |
| `GET` | `/api/auth/me` | Get current user profile |
| `GET` | `/api/lost-items` | Get lost items with search, filters, pagination |
| `POST` | `/api/lost-items` | Report lost item & run AI matching engine |
| `GET` | `/api/found-items` | Get found items |
| `POST` | `/api/found-items` | Report found item with hidden verification details |
| `GET` | `/api/matches` | Get calculated AI matches for user |
| `GET` | `/api/matches/:id` | Get match score breakdown & explanation factors |
| `POST` | `/api/claims` | Submit ownership claim evidence |
| `POST` | `/api/claims/:id/verify` | Submit verification attempt |
| `PUT` | `/api/claims/:id/review` | Approve/reject claim |
| `GET` | `/api/conversations` | Get user in-app message channels |
| `POST` | `/api/conversations/:id/messages` | Send safe message |
| `GET` | `/api/admin/dashboard` | Get MongoDB aggregation stats & metrics |

---

## 🚢 Production Deployment

- **Frontend**: Deploy `client` to Vercel or Netlify with `VITE_API_URL` set to production API URL.
- **Backend**: Deploy `server` to Render, Railway, or AWS EC2 with `NODE_ENV=production` and `MONGODB_URI` set to MongoDB Atlas cluster connection string.
- **Storage**: Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for production image hosting.
