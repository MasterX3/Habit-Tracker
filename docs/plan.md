# Project Plan: Habit Tracker

## 1. Initial Idea
- **Problem:** Building consistent daily routines is difficult when progress is invisible or tracked in overly complex health platforms full of distracting metrics.
- **Intended Users:** University students and busy individuals who want a simple, fast, privacy-friendly tool to define recurring habits and log daily completions.
- **Project Goals:** Provide a clean, responsive web application where users can create recurring habits, check off daily completions on a weekly grid, and immediately see their current streaks and weekly target percentages.
- **Why Selected:** This domain naturally demonstrates date-based state calculations, derived statistics (computing streaks and percentages dynamically from raw check-in dates rather than storing stale counters), immutable React state updates, and local persistence without needing a backend.

## 2. Scope
- **Must-Have Features:**
  - Create, edit, pause/resume, and archive habits (title, category, frequency, weekly target).
  - Toggle daily check-ins on a 7-day weekly view (Monday–Sunday).
  - Dynamically derive current streak (in days) and weekly completion percentage from stored check-in dates.
  - Weekly summary dashboard with overall completion progress and category filtering.
  - Local persistence using `localStorage` seeded with starter JSON data on first load.
- **Optional Features (Nice-to-Have):**
  - Light / Dark theme toggle persisted in `localStorage`.
  - Reset to starter demo data button for easy testing/assessment.
- **Deliberately Left Out:**
  - User authentication, cloud sync, or custom backend API.
  - Payments, social/chat features, or push notifications.
  - Complex biometric or calorie tracking.

## 3. User Journey
1. **First Visit / Onboarding:** User opens `/` (Dashboard) and immediately sees 4 pre-loaded starter habits with sample check-ins for the current week so the interface is immediately understandable.
2. **Daily Tracking:** User clicks day checkboxes (Mon–Sun) on habit cards to mark or unmark completion. Streaks and progress bars update instantaneously.
3. **Creating a Habit:** User clicks "New Habit" (`/habits/new`), fills out the controlled form (Title, Category, Frequency, Weekly Target), receives inline validation feedback if fields are invalid, and submits to return to the Dashboard.
4. **Editing or Pausing:** User clicks "Edit" (`/habits/:id/edit`) to modify a habit's details, or toggles "Pause" on a habit card to temporarily freeze it without losing history.
5. **Archiving & Restoring:** User archives completed or unwanted habits from the Dashboard and views them on `/archive`, where they can restore or permanently delete them.

## 4. Application Structure
- **Routes (React Router):**
  - `/` — `DashboardPage`: Weekly overview, summary metrics, category filter, active/paused habit list.
  - `/habits/new` — `HabitFormPage`: Controlled form for creating a new habit.
  - `/habits/:id/edit` — `HabitFormPage`: Reuses the controlled form pre-populated for editing an existing habit.
  - `/archive` — `ArchivePage`: Lists archived habits with restore and delete actions.
  - `*` — `NotFoundPage`: Friendly 404 screen with navigation back to the Dashboard.
- **Reusable Components (`src/components/`):**
  - `Layout.jsx`: AppBar navigation, responsive container, theme toggle, and skip-to-content link.
  - `WeeklySummary.jsx`: Displays active habit count, today's completions, and overall weekly completion rate.
  - `HabitCard.jsx`: Renders a single habit with category chip, streak badge, 7-day check-in toggles, linear progress bar, and action menu (Edit, Pause/Resume, Archive).
  - `EmptyState.jsx`: Reusable placeholder with icon, message, and call-to-action button for empty lists or missing search/filter results.
- **Shared State & Custom Hooks:**
  - `HabitContext.jsx` (`Context` + `useReducer`): Manages habits array and dispatches immutable state transitions (`ADD_HABIT`, `UPDATE_HABIT`, `TOGGLE_CHECKIN`, `TOGGLE_PAUSE`, `ARCHIVE_HABIT`, `RESTORE_HABIT`, `DELETE_HABIT`, `RESET_DATA`).
  - `useLocalStorage.js`: Custom hook synchronizing React state with `localStorage` safely using `try/catch`.

## 5. Data Model
```json
{
  "id": "habit-1",
  "title": "Read 20 pages",
  "category": "Learning",
  "frequency": "Daily",
  "targetPerWeek": 5,
  "status": "active",
  "createdAt": "2026-11-23",
  "completedDates": ["2026-11-23", "2026-11-24", "2026-11-26"]
}