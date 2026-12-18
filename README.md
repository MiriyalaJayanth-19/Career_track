# CareerTrack

A lightweight, full-stack MERN (MongoDB Atlas, Express.js, React, Node.js) Internship & Job Application Tracker with pipeline management and conversion analytics.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Recharts
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), JWT (`jsonwebtoken`), `bcryptjs`

## Project Structure

```text
P_MERN/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── api/             # Fetch client & endpoint helpers
│   │   ├── components/      # Auth, Dashboard, FilterBar, Table, Drawer, Analytics
│   │   ├── constants/       # Status badges, enums, demo credentials
│   │   └── context/         # AuthContext & ToastContext
│   └── vite.config.js       # Proxies /api -> http://localhost:5000
└── server/                  # Express + Mongoose REST API
    ├── src/
    │   ├── config/          # MongoDB connection
    │   ├── middleware/      # JWT auth & error handling
    │   ├── models/          # User & Application schemas
    │   └── routes/          # /api/auth & /api/applications (+ /analytics)
    ├── .env.example         # Environment variable template
    └── seed.js              # Populates 1 demo user + 25 sample applications
```

## Setup Instructions

### 1. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your MongoDB Atlas connection string and JWT secret:

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/careertrack?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies

From the project root (`P_MERN/`):

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Seed Demo Data

Populate MongoDB Atlas with the demo account and 25 realistic software engineering applications across all funnel stages and the last 8 weeks:

```bash
npm run seed
```

Demo login credentials (also available via the **Fill Demo Credentials** button on the Login screen):
- **Email:** `demo@careertrack.dev`
- **Password:** `DemoPass123!`

### 4. Run Locally

Start the backend server and frontend dev server in two terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Vite React App (http://localhost:5173)
npm run dev:client
```

## API Overview

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/health` | `GET` | No | Health check |
| `/api/auth/register` | `POST` | No | Create account and return JWT |
| `/api/auth/login` | `POST` | No | Authenticate user and return JWT |
| `/api/auth/me` | `GET` | Yes | Return current user profile |
| `/api/applications` | `GET` | Yes | Filter (`status`, `jobType`, `locationType`, `source`, `referredOnly`, `overdueFollowUp`), search (`q`), sort (`sortBy`, `order`), paginate (`page`, `limit`) |
| `/api/applications` | `POST` | Yes | Create application and initialize `stageHistory` |
| `/api/applications/:id` | `PATCH` | Yes | Update fields and append `stageHistory` on status change |
| `/api/applications/:id` | `DELETE` | Yes | Delete owned application |
| `/api/applications/analytics` | `GET` | Yes | MongoDB aggregation pipeline (`$match`, `$group`, `$facet`) for funnel, conversions, referral vs. non-referral, 8-week trend, and follow-up counts |
