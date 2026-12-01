# HabitFlow — Weekly Habit Tracker

A focused, responsive web application for defining recurring habits, logging daily completions across the current week (Monday–Sunday), and tracking consecutive streaks and weekly target progress without complex health-platform overhead.

![Dashboard on desktop](docs/screenshots/desktop-dashboard.jpg)

## Purpose & Key Features

- **Weekly Check-In Grid:** Toggle daily completions for the current week (Monday–Sunday) directly from the dashboard. Future days and paused habits cannot be ticked.
- **Derived Statistics (No Stale Counters):** Current streaks and weekly target percentages are computed from the stored completion dates (`YYYY-MM-DD`) on every render; they are never saved separately.
  - **Daily** habits: streak = consecutive days completed.
  - **Flexible** habits: streak = consecutive weeks in which the weekly target was reached.
- **Habit Lifecycle Management:** Create habits, edit them, pause/resume without losing history, archive and restore, and permanently delete archived habits (with confirmation).
- **Category Filtering & Summary Metrics:** Filter by category (`Health`, `Learning`, `Productivity`, `Fitness`, `Mindfulness`) and see habits completed today, the weekly goal rate and the top active streak.
- **Responsive Accessible UI:** Material UI with light and dark themes, semantic landmarks, a skip link, keyboard-operable controls, ARIA labels and inline form validation.
- **Local Persistence:** All changes are saved in `localStorage`. On the first visit the app loads starter habits from bundled JSON.

## Tech Stack

- **React 19** + **Vite 8**
- **React Router 7** (`BrowserRouter`, `Routes`, `Route`)
- **Material UI 9** + Emotion + Material Icons
- **State Management:** React Context + `useReducer` + custom `useLocalStorage` hook
- **Linting:** oxlint

## Routes

| Path | Page | Purpose |
| --- | --- | --- |
| `/` | `DashboardPage` | Weekly summary, category filter, habit cards with check-ins |
| `/habits/new` | `HabitFormPage` | Create a habit |
| `/habits/:id/edit` | `HabitFormPage` | Edit an existing habit (shows "Habit not found" for an unknown id) |
| `/archive` | `ArchivePage` | Restore or permanently delete archived habits |
| `*` | `NotFoundPage` | 404 page with a link back to the dashboard |

## Setup & Local Installation

Requirements: [Node.js](https://nodejs.org/) 20 or newer (npm is included).

1. **Clone the repository:**
   ```bash
   git clone https://github.com/MasterX3/Habit-Tracker.git
   cd Habit-Tracker
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Start the development server:**
   ```bash
   npm run dev
   ```
4. Open the address shown in the terminal (normally <http://localhost:5173>).

No environment variables or API keys are needed, so there is no `.env` file.

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server with hot reload |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with oxlint |

## Data Source

- **No public API** is used.
- **Bundled JSON (read-only):** `src/data/starterHabits.json` contains four starter habits. Instead of fixed dates it stores `relativeOffsets` (e.g. `-1` = yesterday), which `src/services/starterData.js` converts into real dates relative to today, so the demo always looks current. The file is loaded with a dynamic `import()`, which gives a real loading state and an error state if it cannot be loaded.
- **localStorage (user data):**
  - `habit_tracker_v1` — the array of habits.
  - `habit_tracker_theme` — `"light"` or `"dark"`.

### Data Model

```json
{
  "id": "habit-1",
  "title": "Read 20 pages",
  "category": "Learning",
  "frequency": "Daily",
  "targetPerWeek": 5,
  "status": "active",
  "createdAt": "2026-11-17",
  "completedDates": ["2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01"]
}
```

`status` is `active`, `paused` or `archived`. Streaks and percentages are derived from `completedDates` by the pure functions in `src/utils/habitStats.js`.

## Project Structure

```
src/
  App.jsx               theme, providers and routes
  main.jsx              entry point
  components/           reusable UI: Layout, HabitCard, HabitForm, WeeklySummary,
                        ProgressBar, EmptyState, ConfirmDialog
  pages/                route-level screens: Dashboard, HabitForm, Archive, NotFound
  context/              habitContext (createContext), HabitProvider, habitReducer
  hooks/                useLocalStorage, useHabits
  services/             starterData (loads and transforms the bundled JSON)
  utils/                dateUtils, habitStats, habitValidation
  constants/            habitOptions (categories, frequencies, limits)
  data/                 starterHabits.json
  theme/                theme.js (Material UI light/dark theme)
docs/
  plan.md               project plan, changes during development, completion evidence
  screenshots/          desktop and mobile screenshots
```

## How It Works (Key Code)

- **State:** `HabitProvider` keeps the habits in a `useReducer`. `habitReducer` is a pure function that always returns new arrays/objects (`map`, `filter`, spread). Components read state and `dispatch` through the `useHabits()` hook.
- **Persistence:** `useLocalStorage` reads storage once (lazy initial state) and writes in a `useEffect`. Read and write errors are caught and shown as an alert instead of crashing the app.
- **Dates:** `toLocalDateString` builds `YYYY-MM-DD` from local time (not `toISOString()`, which uses UTC). Weeks run Monday–Sunday.
- **Forms:** `HabitForm` is a controlled form. `validateHabit()` returns one error per invalid field; errors appear under the fields and focus moves to the first invalid field.

## Testing

Checked manually in the browser (desktop and 375 px mobile, light and dark mode):

- First visit loads the starter habits; ticking a day and refreshing keeps the change.
- Create and edit with invalid and valid values; success message after saving.
- Pause/resume, archive, restore, delete with confirmation, reset demo with confirmation.
- Unknown URL shows the 404 page; `/habits/unknown/edit` shows "Habit not found".
- Corrupted `localStorage` data shows a warning and falls back to the starter habits.
- Streak edge cases: today not ticked yet (streak continues from yesterday), a missed day breaks a daily streak, a weekly streak counts the current week only once its target is reached.

There are no automated tests.

## Known Limitations

- Only the current week is shown; past weeks cannot be viewed or edited.
- Data is stored in one browser on one device; clearing site data removes it (no sync or export).
- A day is either done or not done; there are no counts per day (e.g. "8 glasses of water").
- Pausing a habit does not freeze its streak: days missed while paused break a daily streak.
- "Reset Demo" replaces all habits with the starter data (after confirmation).
- If the app stays open past midnight, "today" updates on the next render rather than exactly at midnight.
