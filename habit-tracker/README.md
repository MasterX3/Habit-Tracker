# Habit Tracker

A small React application for defining recurring habits and ticking them off day by
day. The dashboard shows today's progress, this week's progress and current streaks,
without turning into a complex health platform.

Everything is stored in the browser (`localStorage`) — there is no account and no backend.

![Dashboard on desktop](docs/screenshots/desktop-dashboard.jpg)

## Main features

- **Create habits** with a title, category, frequency (daily or weekly) and a weekly target.
- **Record daily completion** with one click on the *Today* page.
- **Weekly view** with previous/next week navigation to fill in missed days.
- **Current streaks** (days for daily habits, weeks for weekly habits) and
  **completion percentages**, all calculated from the stored check-ins.
- **Weekly summaries** with progress rings and bars.
- **Edit, pause/resume, archive/restore and delete** habits (delete asks for confirmation).
- **Sample habits** from bundled JSON for a quick demo.
- **Light and dark theme**, remembered between visits.
- Responsive layout (phone to desktop) and accessible labels, headings and keyboard use.

## Pages (React Router)

| Path | Page |
| --- | --- |
| `/` | Today — tick today's habits, progress cards, streaks |
| `/week` | Week — habits × days grid, week navigation, weekly total |
| `/habits` | Manage habits in Active / Paused / Archived tabs (`?status=`) |
| `/habits/new`, `/habits/:habitId/edit` | Habit editor (one page for create and edit) |
| `*` | Not-found page |

## Setup

Requirements: [Node.js](https://nodejs.org/) 20 or newer (npm is included).

```bash
git clone <repository-url>
cd habit-tracker
npm install
npm run dev
```

Then open the address shown in the terminal (normally <http://localhost:5173>).
No environment variables are needed, so there is no `.env` file.

## Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite development server with hot reload |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm test` | Runs the unit tests once (Vitest) |
| `npm run test:watch` | Runs the tests again on every change |
| `npm run lint` | Checks the code with oxlint |

## Data source

- **No public API** is used.
- **Bundled JSON** (read-only):
  - `src/data/categories.json` — the list of categories and their colours.
  - `src/data/sampleHabits.json` — starter habits. Dates are stored as "days ago" and
    converted to real dates when loaded, so the demo is always current. The file is
    loaded with a dynamic `import()`, which gives a real loading and error state.
- **localStorage** (data the user creates):
  - `habit-tracker:data` — `{ habits: [...], checkIns: [...] }`
  - `habit-tracker:theme` — `"light"` or `"dark"`
  - `habit-tracker:data-backup` — only created if saved data was unreadable.

### Data model

```js
// Habit
{ id, title, category, frequency: 'daily' | 'weekly', target, status: 'active' | 'paused' | 'archived', createdAt: 'YYYY-MM-DD' }
// Check-in (one per habit per day)
{ habitId, date: 'YYYY-MM-DD' }
```

Streaks and percentages are **never saved**; they are derived from check-ins with the
pure functions in `src/utils/stats.js`.

## How the code is organised

```
src/
  App.jsx            theme + providers + routes
  main.jsx           entry point
  components/        reusable UI (Layout, HabitForm, HabitCard, HabitCheckItem, WeekGrid,
                     WeekNavigator, ProgressRing, ProgressBar, StatCard, CategoryChip,
                     StreakBadge, EmptyState, ConfirmDialog)
  pages/             route-level screens (Dashboard, Week, Habits, HabitEditor, NotFound)
  context/           HabitsContext, HabitsProvider (useReducer) and habitsReducer
  hooks/             useLocalStorage, useWeekNavigation, useHabits
  services/          storage.js (localStorage), sampleData.js (bundled JSON loading)
  utils/             dates.js, stats.js, validation.js, habits.js (+ *.test.js)
  data/              categories.json, sampleHabits.json
  theme/             theme.js (Material UI light/dark theme)
docs/
  plan.md            original plan, changes during development, completion evidence
  screenshots/       desktop and mobile screenshots
```

### Key ideas

- **Shared state:** `HabitsProvider` keeps `{ habits, checkIns }` in a `useReducer`.
  The reducer (`habitsReducer.js`) is a pure function that always returns new arrays and
  objects (immutable updates). Components read the state and actions with `useHabits()`.
- **Persistence:** the provider saves the state to `localStorage` in a `useEffect`
  whenever it changes. `src/services/storage.js` catches every storage error.
- **Custom hooks:** `useLocalStorage(key, initialValue)` works like `useState` but keeps
  the value between visits (used for the theme). `useWeekNavigation(today)` keeps only a
  week offset and derives the 7 dates of the selected week.
- **Dates:** dates are `YYYY-MM-DD` strings built from local time, weeks run Monday–Sunday
  (`src/utils/dates.js`).
- **Streaks:** daily — consecutive ticked days back from today (if today is not ticked yet,
  counting starts from yesterday). Weekly — consecutive weeks where check-ins ≥ target
  (the current week counts once its target is reached).
- **Forms:** `HabitForm` is a controlled form; `validateHabit()` returns an error per field,
  errors are shown under the fields and focus moves to the first invalid field.

## Testing

`npm test` runs 35 unit tests for date helpers, streaks and percentages, form validation
and the reducer. The manual test checklist is in [`docs/plan.md`](docs/plan.md#9-testing-plan).

## Known limitations

- Data lives in one browser on one device; clearing site data deletes it (no sync or export).
- A day is either done or not done — no counts per day (e.g. "8 glasses of water").
- Pausing a habit does not freeze its streak: days missed while paused break a daily streak.
- Check-ins can only be entered from the habit's creation date up to today.
- If the app stays open past midnight, "today" updates on the next interaction/render,
  not exactly at midnight.
- Weekly habits are not "due" on a specific day, so they are not part of the *Today* percentage.
- Weeks always start on Monday; dates are shown in British English format.
