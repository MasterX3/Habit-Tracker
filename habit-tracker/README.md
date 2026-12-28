# HabitFlow — Full-Stack Habit Tracker

A full-stack application for defining recurring habits and ticking them off day by day. The dashboard shows today's progress, this week's progress and current streaks, backed by a **PostgreSQL** database via an **Express 5 + Prisma 7** REST API.

- **Frontend:** React, Vite, Material UI (MUI), React Router (`client/`)
- **Backend:** Node.js (ES Modules), Express 5, Prisma 7 (`@prisma/adapter-pg`), CORS, dotenv (`server/`)
- **Database:** PostgreSQL (containerized with Docker)
- **Theme:** Light/dark mode preference is still stored locally in `localStorage`.

![Dashboard on desktop](docs/screenshots/desktop-dashboard.jpg)

## Main features

- **Create habits** with a title, category, frequency (Daily / Flexible) and a weekly target.
- **Record daily completion** with one click on the Dashboard (persisted to PostgreSQL via `PUT`/`DELETE` check-in endpoints).
- **Current streaks** (days for daily habits, weeks for weekly habits) and **completion percentages**, derived dynamically from stored check-ins.
- **Weekly summaries** with progress bars and category filtering.
- **Edit, pause/resume, archive/restore and delete** habits (delete asks for confirmation).
- **Light and dark theme**, remembered between visits.
- Responsive layout (phone to desktop) and accessible labels, headings and keyboard use.

## Pages (React Router)

| Path | Page |
| --- | --- |
| `/` | Dashboard — tick today's habits, weekly progress cards, category filters and streaks |
| `/habits/new`, `/habits/:id/edit` | Habit editor (create and edit) |
| `/archive` | Archived habits (restore or delete) |
| `*` | Not-found page |

## Project structure

```text
habit-tracker/
├── client/                  # Frontend (React, Vite, MUI, React Router)
│   └── src/
│       ├── api/             # REST API client (habitsApi.js)
│       ├── components/      # Reusable UI components (Layout, cards, forms)
│       ├── context/         # HabitProvider (useReducer synced with API) & habitReducer
│       ├── hooks/           # Custom hooks (e.g. useLocalStorage for theme)
│       ├── pages/           # DashboardPage, HabitFormPage, ArchivePage, NotFoundPage
│       ├── theme/           # Material UI light/dark theme
│       └── utils/           # Date & stats helpers
├── server/                  # Backend (Node.js ESM, Express 5, Prisma 7)
│   ├── prisma/              # Prisma schema, migrations and seed script
│   ├── src/
│   │   ├── lib/             # Prisma singleton client
│   │   ├── middleware/      # Error handler & 404 middleware
│   │   ├── routes/          # Express routes (/api/habits, check-ins)
│   │   ├── validation/      # Request payload & date validation
│   │   ├── app.js           # Express app configuration (testable without listening)
│   │   └── index.js         # HTTP server entry point & graceful shutdown
│   └── test/                # Automated API integration tests (node:test + supertest)
├── docker-compose.yml       # PostgreSQL container
└── README.md
```

## Setup (Local Development)

Requirements:
- [Node.js](https://nodejs.org/) 20 or newer (npm is included)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for PostgreSQL)

### 1. Start PostgreSQL (Docker)

From the project root (`habit-tracker/`):

```bash
docker compose up -d
docker compose ps
```

### 2. Configure and start the backend (`server/`)

```bash
cd server
npm install
```

Make sure `server/.env` contains your `DATABASE_URL` (and optionally `PORT=3001`), then generate the Prisma client, apply migrations and seed the database:

```bash
npx prisma generate
npx prisma migrate deploy
npm run seed
```

Start the API server in development mode:

```bash
npm run dev
```

The API will run at <http://localhost:3001>.

### 3. Configure and start the frontend (`client/`)

In a second terminal:

```bash
cd client
npm install
```

Optionally create `client/.env` (defaults to `http://localhost:3001/api`):

```env
VITE_API_URL=http://localhost:3001/api
```

Start the Vite dev server:

```bash
npm run dev
```

Open the address shown in the terminal (normally <http://localhost:5173>).

## API endpoints

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check (`{ status: "ok" }`) |
| `GET` | `/api/habits` | List habits with filtering (`status`, `category`, `search`), sorting (`sortBy`, `order`) and pagination (`page`, `limit`) |
| `GET` | `/api/habits/:id` | Get a single habit with its `completedDates` |
| `POST` | `/api/habits` | Create a new habit (`201`) |
| `PATCH` | `/api/habits/:id` | Partially update a habit |
| `DELETE` | `/api/habits/:id` | Permanently delete a habit (`204`) |
| `PUT` | `/api/habits/:id/check-ins/:date` | Upsert a check-in for `YYYY-MM-DD` |
| `DELETE` | `/api/habits/:id/check-ins/:date` | Remove a check-in for `YYYY-MM-DD` (`204`) |

## Testing

With PostgreSQL running, run the backend integration tests from `server/`:

```bash
cd server
npm test
```

This runs automated tests using `node:test` and `supertest`, covering health check, pagination, creation, validation (`400`), updates (`PATCH`), check-ins (`PUT`/`DELETE`), `404` handling and deletion (`DELETE`).

## Key design notes

- **Shared state & API sync:** `HabitProvider` keeps habits in a `useReducer` and synchronizes every action (`ADD_HABIT`, `UPDATE_HABIT`, `TOGGLE_CHECKIN`, `TOGGLE_PAUSE`, `ARCHIVE_HABIT`, `RESTORE_HABIT`, `DELETE_HABIT`) with the Express API. If a request fails, state is re-synced from the server and an error message is surfaced.
- **Data model:** PostgreSQL stores `Habit` and `HabitCheckIn` (with a unique constraint on `(habitId, date)`). Streaks and percentages are **never saved**; they are derived from `completedDates` on the client.
- **Dates:** dates are `YYYY-MM-DD` strings built from local time; weeks run Monday–Sunday.
- **Streaks:** daily — consecutive ticked days back from today (if today is not ticked yet, counting starts from yesterday). Weekly — consecutive weeks where check-ins ≥ target.

## Known limitations

- No user accounts or authentication yet (single shared workspace in the database).
- A day is either done or not done — no counts per day (e.g. "8 glasses of water").
- Pausing a habit does not freeze its streak: days missed while paused break a daily streak.
- Weeks always start on Monday.
