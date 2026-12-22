# Sikkim Heritage Trails

A full-stack cultural heritage and tourism platform focused on the Buddhist monasteries of Sikkim. The project brings together curated monastery profiles, travel discovery, route planning, community contributions, and an admin workspace in one modern web application.

## Overview

Monasteries of Sikkim is designed as a digital showcase for sacred architecture, living traditions, and visitor planning. It combines a React frontend with a FastAPI backend, seeded monastery content, analytics, gallery moderation, and Firebase-backed authentication when configured.

## Highlights

- Detailed profiles for 10 seeded monasteries across Sikkim
- Search, sorting, and district-based monastery discovery
- Rich monastery detail pages with history, architecture, timings, ratings, and imagery
- Festival and cultural storytelling pages
- Trip planner with backend route optimization
- OpenStreetMap fallback for map visualization
- Visitor feedback and moderated community gallery uploads
- Admin dashboard for stats, reviews, gallery moderation, monastery records, and user listings
- Firebase Authentication and Firestore sync when credentials are configured
- Local demo-friendly auth fallback for development

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- Tailwind CSS 4
- Framer Motion
- Firebase Web SDK
- Axios

### Backend

- FastAPI
- Motor / MongoDB
- Firebase Admin SDK
- SlowAPI
- Loguru
- Google Maps Distance Matrix integration

## Project Structure

```text
monasteries-of-sikkim/
|-- frontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   `-- vite.config.js
|-- backend/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- firebase_admin_config.py
|   |-- main.py
|   `-- requirements.txt
`-- README.md
```

## Features

### Public Experience

- Homepage with featured monastery storytelling
- Monastery catalogue with sorting and search
- Monastery detail pages
- Festival and static cultural pages
- User profile flow
- Community gallery and reviews

### Travel Planning

- Add monasteries into a trip list
- Reorder stops manually
- Optimize routes from the backend
- Generate a simple day-wise itinerary
- View route context in Google Maps or OpenStreetMap

### Admin Workspace

- Dashboard with usage and sentiment summaries
- Review moderation
- Pending gallery approvals
- Monastery management
- Firestore-backed user listing

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB local instance or MongoDB Atlas
- Optional: Firebase project
- Optional: Google Maps API key

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Environment Variables

Create `backend/.env` and `frontend/.env` as needed.

### Backend

```env
MONGODB_URI=mongodb://localhost:27017/monasteries_sikkim
CORS_ORIGINS=http://localhost:5173

FIREBASE_PROJECT_ID=
FIREBASE_PRIVATE_KEY_ID=
FIREBASE_PRIVATE_KEY=
FIREBASE_CLIENT_EMAIL=
FIREBASE_CLIENT_ID=
FIREBASE_STORAGE_BUCKET=

GOOGLE_MAPS_API_KEY=
ADMIN_EMAIL=admin@sikkim.com
ANTHROPIC_API_KEY=
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:8000

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

VITE_GOOGLE_MAPS_API_KEY=
```

## Notes

- The backend seeds monastery and feedback data on first startup if collections are empty.
- Route optimization uses Google Maps when an API key is available; otherwise it falls back gracefully.
- The frontend is currently desktop-first and shows a desktop recommendation screen on smaller viewports.
- Admin access lives under `/monastery-admin-2026`.

## Useful Commands

```bash
# frontend
cd frontend
npm run dev
npm run build
npm run lint

# backend
cd backend
uvicorn main:app --reload
```

## License

Add a license before publishing publicly if you want others to reuse the project.
