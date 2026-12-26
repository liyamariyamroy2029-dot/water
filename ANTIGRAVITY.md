# Water Intake Tracker — Antigravity Project Guide

## Overview
A fullstack **Water Intake Tracker** web application built exclusively with **JavaScript** (no TypeScript), using **React (Vite)** on the frontend, **Node.js + Express (CommonJS)** on the backend, and **MongoDB (Mongoose)** for persistence.

## Core Rules & Stack Constraints
- **Language**: JavaScript only (`.js` / `.jsx`). Do **not** introduce TypeScript (`.ts` / `.tsx`) or `@types/*` packages.
- **Backend Module System**: Node.js **CommonJS** (`require` / `module.exports`, `"type": "commonjs"` in `backend/package.json`). Do **not** use ES module `import`/`export` syntax in `backend/`.
- **Database**: MongoDB via Mongoose (`mongodb://localhost:27017/water_tracker` for local dev). Never commit real `.env` secrets.
- **Frontend**: React + Vite (`frontend/`) communicating with the Express API via `/api/*` (proxied to `http://localhost:5000` in Vite dev).

## Project Structure
```text
water-intake-tracker/
├── ANTIGRAVITY.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js
│       ├── app.js
│       ├── config/db.js
│       ├── models/
│       │   ├── WaterLog.js
│       │   └── GoalSetting.js
│       ├── controllers/
│       │   ├── waterController.js
│       │   └── goalController.js
│       ├── routes/
│       │   ├── waterRoutes.js
│       │   └── goalRoutes.js
│       └── utils/dateUtils.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/waterApi.js
        └── utils/dateUtils.js
```

## MongoDB Collections
1. **`waterlogs`** (`backend/src/models/WaterLog.js`)
   - `amountMl` (Number, required, 10–5000)
   - `drinkType` (String, enum: `water`, `sparkling`, `herbal_tea`, `electrolyte`, default `water`)
   - `note` (String, optional, max 200 chars)
   - `dateKey` (String, `YYYY-MM-DD`, indexed)
   - `loggedAt` (Date, default `Date.now`)
2. **`goalsettings`** (`backend/src/models/GoalSetting.js`)
   - `key` (String, unique, default `'default'`)
   - `dailyGoalMl` (Number, 500–10000, default `2500`)
   - `cupPresetsMl` (Array of Numbers, default `[200, 250, 350, 500]`)
   - `unit` (String, enum: `ml` | `L`, default `ml`)

## API Endpoints
- `GET /api/health` — Health check
- `GET /api/water/summary?date=YYYY-MM-DD&days=7` — Today's intake total, goal progress, logs, multi-day chart history, and current goal-met streak
- `GET /api/water/logs?date=YYYY-MM-DD` — List water logs (optionally filtered by date)
- `POST /api/water/logs` — Create a new intake entry
- `PATCH /api/water/logs/:id` — Update an existing intake entry
- `DELETE /api/water/logs/:id` — Delete an intake entry
- `GET /api/goals` — Fetch daily goal & quick-add cup presets
- `PUT /api/goals` — Update daily goal & quick-add cup presets

## Local Run Commands
1. Ensure MongoDB is running locally on `mongodb://localhost:27017`.
2. **Backend**:
   ```powershell
   cd backend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```
3. **Frontend** (in a second terminal):
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173`.
