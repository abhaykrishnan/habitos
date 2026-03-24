# HabitOS — Local Habit Tracker

A fully local, SQLite-powered habit tracker with daily check-offs, monthly grid view,
goal tracking, analytics, and journaling. No cloud, no account, no data leaving your machine.

---

## Tech Stack

| Layer     | Tech                        |
|-----------|-----------------------------|
| Frontend  | React 18 + Vite             |
| Backend   | Node.js + Express           |
| Database  | SQLite via `better-sqlite3` |
| Styling   | Plain CSS (no framework)    |

---

## Prerequisites

Make sure you have these installed:

- **Node.js** v18 or higher → https://nodejs.org
- **npm** v9 or higher (comes with Node)

Check versions:
```bash
node --version   # should be v18+
npm --version    # should be v9+
```

---

## Project Structure

```
habitos/
├── backend/
│   ├── server.js        ← Express API server
│   ├── db.js            ← SQLite schema + connection
│   ├── package.json
│   └── habitos.db       ← Auto-created on first run
│
└── frontend/
    ├── src/
    │   ├── App.jsx           ← Root component + routing
    │   ├── api.js            ← All API calls to backend
    │   ├── utils.js          ← Shared helpers + constants
    │   ├── index.css         ← Global styles
    │   ├── main.jsx          ← React entry point
    │   ├── components/
    │   │   ├── Icon.jsx      ← SVG icon set
    │   │   └── Modals.jsx    ← All modal forms
    │   └── pages/
    │       ├── Dashboard.jsx
    │       ├── Habits.jsx
    │       ├── MonthlyView.jsx  ← Excel-style grid
    │       ├── Goals.jsx
    │       ├── Analytics.jsx
    │       └── Journal.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## Installation & Setup

### Step 1 — Install backend dependencies

```bash
cd habitos/backend
npm install
```

This installs: `express`, `cors`, `better-sqlite3`, `nodemon`

### Step 2 — Install frontend dependencies

```bash
cd habitos/frontend
npm install
```

This installs: `react`, `react-dom`, `vite`, `@vitejs/plugin-react`

---

## Running the App

You need **two terminals** running simultaneously.

### Terminal 1 — Start the backend

```bash
cd habitos/backend
npm run dev        # uses nodemon (auto-restarts on changes)
# or
npm start          # plain node, no auto-restart
```

You should see:
```
🟢 HabitOS API running at http://localhost:3001
📦 Database: habitos.db
```

The SQLite database file `habitos.db` is auto-created in the `backend/` folder on first run.

### Terminal 2 — Start the frontend

```bash
cd habitos/frontend
npm run dev
```

You should see:
```
  VITE v5.x  ready in Xms
  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser.

---

## API Endpoints (for reference)

| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| GET    | /api/habits                   | List all habits          |
| POST   | /api/habits                   | Create habit             |
| PUT    | /api/habits/:id               | Update habit             |
| DELETE | /api/habits/:id               | Delete habit             |
| GET    | /api/completions              | All completions (map)    |
| GET    | /api/completions?from=&to=    | Completions in range     |
| POST   | /api/completions/toggle       | Toggle a completion      |
| GET    | /api/goals                    | List all goals           |
| POST   | /api/goals                    | Create goal              |
| PUT    | /api/goals/:id                | Update goal              |
| DELETE | /api/goals/:id                | Delete goal              |
| GET    | /api/journal                  | List all journal entries |
| POST   | /api/journal                  | Create journal entry     |
| DELETE | /api/journal/:id              | Delete journal entry     |
| GET    | /api/habits/:id/streak        | Get streak for habit     |
| GET    | /api/health                   | Health check             |

---

## Database Schema

```sql
habits (id, name, category, reminder, note, created_at)
completions (id, habit_id, date)          -- UNIQUE per habit+date
goals (id, title, category, deadline, progress, note, created_at)
journal (id, date, text, mood, created_at)
journal_habit_tags (journal_id, habit_id) -- many-to-many tags
```

---

## Features

- **Dashboard** — Daily stats, week bar chart, today's habits, recent journal
- **Habits** — Daily check-off, 30-day heatmap, streak counter, category + reminder
- **Monthly View** — Excel-style grid: habits as rows, days as columns. Click any cell to toggle. Shows day totals and per-habit monthly completion %.
- **Goals** — Progress bar, deadline countdown, update anytime
- **Analytics** — 30-day completion chart, top streaks, category breakdown, mood trend
- **Journal** — Daily entries with mood (1–5), habit tagging

---

## Backup Your Data

Your data lives in one file:
```bash
habitos/backend/habitos.db
```

To back it up, just copy this file anywhere. To restore, replace it.

To export as JSON (optional), you can use the sqlite3 CLI:
```bash
sqlite3 habitos.db ".mode json" ".output export.json" "SELECT * FROM habits;"
```

---

## Stopping the App

Press `Ctrl+C` in both terminals.

---

## Troubleshooting

**"Cannot connect to backend"**
→ Make sure `npm run dev` is running in the `backend/` folder on port 3001.

**Port already in use**
→ Kill the process: `lsof -ti:3001 | xargs kill` (Mac/Linux)
→ Or change the port in `backend/server.js` and `frontend/vite.config.js`

**`better-sqlite3` install fails**
→ You may need build tools. On Mac: `xcode-select --install`
→ On Ubuntu/Debian: `sudo apt-get install build-essential python3`
→ On Windows: `npm install --global windows-build-tools`
