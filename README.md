# Sikkim Heritage Trails

A full-stack cultural heritage and travel-planning platform for discovering Buddhist monasteries across Sikkim. Explore monastery profiles and festivals, plan an itinerary, and contribute photos and feedback.

## Features

- **Monastery discovery:** Browse profiles with history, architecture, location, visiting information, imagery, and festivals. Search and filter by district.
- **Festival calendar:** Explore festivals associated with monasteries.
- **Trip planner:** Select monasteries, plan a multi-day itinerary, and optimize visit order using Google Maps distance data when configured.
- **Maps:** View trip locations with an OpenStreetMap fallback.
- **Community gallery and feedback:** Submit photos and reviews; administrators can moderate gallery submissions.
- **Admin dashboard:** Manage monastery listings, review feedback, moderate gallery submissions, and view analytics.
- **Authentication:** Firebase Authentication and Firestore user sync are supported when configured. A local demo-auth flow is available for development.
- **Seed data:** The backend inserts sample data for 10 monasteries if the MongoDB monasteries collection is empty.

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router, Tailwind CSS 4, Framer Motion, Firebase Web SDK, Axios
- **Backend:** Python, FastAPI, MongoDB, Motor, PyMongo, Firebase Admin SDK, SlowAPI, Loguru
- **Optional integrations:** Google Maps Distance Matrix API, Firebase Authentication and Firestore

## Project Structure

```text
sikkim-heritage-trails/
├── backend/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── firebase_admin_config.py
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Prerequisites

- Node.js 20.19+ or 22.12+
- Python 3.10+
- MongoDB running locally or a MongoDB Atlas connection string
- Optional: Firebase project for Firebase authentication and Firestore-backed user features
- Optional: Google Maps API key for driving-distance-based route optimization

## Getting Started

### 1. Configure Environment Variables

From the repository root, copy the example files:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Update the values in each `.env` file. At minimum, configure `MONGODB_URI` in `backend/.env` and ensure MongoDB is running.

### Backend Variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string, including the database name |
| `CORS_ORIGINS` | Comma-separated frontend origins allowed by the API |
| `ADMIN_EMAIL` | Email address used for backend admin access checks |
| `FIREBASE_PROJECT_ID` | Firebase project ID |
| `FIREBASE_PRIVATE_KEY_ID` | Firebase service-account private key ID |
| `FIREBASE_PRIVATE_KEY` | Firebase service-account private key |
| `FIREBASE_CLIENT_EMAIL` | Firebase service-account email |
| `FIREBASE_CLIENT_ID` | Firebase service-account client ID |
| `FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket |
| `GOOGLE_MAPS_API_KEY` | Optional key for Google Maps route-distance data |

### Frontend Variables

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Backend API URL; defaults to `http://localhost:8000` |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Authentication domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase application ID |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional frontend Maps configuration |
| `VITE_ADMIN_EMAIL` | Admin email used by the frontend |
| `VITE_DEMO_ADMIN_PASSWORD` | Local demo-auth password override; development only |

If using Firebase, configure the Firebase Web settings in the frontend and the service-account settings in the backend. Enable the authentication providers you intend to use. Keep the frontend and backend admin email settings aligned.

> **Security:** Never commit `.env` files, Firebase service-account credentials, or other secrets. Values prefixed with `VITE_` are included in browser code and must not contain private credentials. The local demo-auth flow is for development only; configure and verify production authentication before deploying.

### 2. Start the Backend

In a terminal from the repository root:

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at [http://localhost:8000](http://localhost:8000). Interactive API documentation is available at [http://localhost:8000/docs](http://localhost:8000/docs), and the health endpoint is [http://localhost:8000/health](http://localhost:8000/health).

### 3. Start the Frontend

In another terminal from the repository root:

```powershell
Set-Location frontend
npm install
npm run dev
```

Vite prints the local frontend URL when the development server starts. It is normally [http://localhost:5173](http://localhost:5173).

## API Overview

| Route | Description |
|---|---|
| `GET /health` | API health check |
| `/monasteries` | List, search, filter, retrieve, create, update, and delete monastery records |
| `GET /monasteries/festivals` | Retrieve festival events |
| `/feedback` | Submit and retrieve feedback; admin deletion |
| `/gallery` | Submit photos, list approved photos, and moderate submissions |
| `POST /trip/optimize` | Optimize a submitted trip and return a day-wise itinerary |
| `POST /analytics/event` | Record an analytics event |
| `GET /stats` | Retrieve dashboard statistics |
| `/users` | Sync the authenticated user's profile and list users for administrators |

Admin-only endpoints require backend authorization. See the interactive API documentation at `/docs` for request and response schemas.

## Development and Tests

### Frontend

```powershell
Set-Location frontend
npm test
npm run lint
npm run build
```

### Backend

```powershell
Set-Location backend
python -m unittest discover -s tests -v
```

## Notes and Limitations

- MongoDB is required for backend data. Seed records are inserted only when the monasteries collection is empty.
- Google Maps route-distance data is optional. When the Maps API is unavailable or not configured, route planning falls back to the submitted monastery order.
- Festival dates may be estimated from the festival month and name. Check official monastery or local sources for current event dates.
- Firebase-backed authentication and Firestore features require valid Firebase configuration.
- The demo authentication flow is intended for local development, not public production use.
- Travel times and route suggestions are estimates. Verify current road, weather, and local travel conditions before a trip.
