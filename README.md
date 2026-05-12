# NEXUS Analyze — Full Stack App

## Project Structure
```
nexus-full/
├── frontend/     ← React + Vite (UI)
├── backend/      ← Node.js + Express + MongoDB (API)
└── README.md
```

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env        # Edit .env with your MongoDB URI & JWT secret
npm run dev                  # Starts on http://localhost:5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev                  # Starts on http://localhost:5173
```

### 3. MongoDB
- Install MongoDB locally: https://www.mongodb.com/try/download/community
- OR use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas
- Update MONGO_URI in backend/.env

## Backend API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/auth/me | Yes | Get current user |
| POST | /api/analysis/scan | Optional | Scan code for CWE issues |
| GET | /api/analysis/history | Yes | Get scan history |
| POST | /api/config/save | Yes | Save weight config |
| GET | /api/config/load | Yes | Load saved config |
| DELETE | /api/config/delete | Yes | Delete saved config |

## Features
- **Code Analyzer** — paste code, get CWE vulnerability highlights + fix suggestions
- **TQI Dashboard** — upload JSON definition, view quality factor bars + tree graph
- **Weight Editor** — click any edge weight to edit, scores update live
- **Cloud Save** — login to save/load configurations (requires backend + MongoDB)
- **Offline Mode** — code scanning works without backend (client-side fallback)

## Environment Variables (backend/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/nexus_analyzer
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```
