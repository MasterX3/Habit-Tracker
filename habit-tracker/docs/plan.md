# Habit Tracker — Project Plan

> This file was written before implementation started. The original sections are kept
> as they were; anything that changed later is appended under
> **Changes during development** with the reason.

---

## 1. Initial idea

**Problem.** People who try to build small routines (reading, exercise, drinking water,
studying) often lose track after a few days. Most habit apps are either too simple
(a to-do list) or too complex (full health platforms with accounts and charts).

**Intended users.** Students and anyone who wants a quick, private way to tick off a
few daily or weekly habits and see whether they are keeping up.

**Goals.**

- Define recurring habits (daily or a number of times per week).
- Tick a habit as done for a day in one click.
- See the current streak and this week's progress at a glance.
- Keep all data in the browser — no account, no backend.

**Why this idea.** It practises exactly the Year 3 topics: date-based state, derived
statistics (streaks and percentages calculated from check-ins, never stored), reusable
progress components, a Material UI theme, forms with validation and local persistence.
The scope is small enough to finish properly.

## 2. Scope

**Must have**

- Create a habit with title, category, frequency (daily / weekly) and target.
- Edit, pause/resume, archive/restore and delete habits.
- Record whether a habit was done on a given day (today on the dashboard, any past day
  of a week in the weekly view).
- Current streak per habit, calculated from check-ins.
- Weekly summary: done vs target per habit and overall weekly percentage.
- Data saved in `localStorage`; starter (sample) habits loaded from bundled JSON.
- Light / dark theme, responsive layout, accessible labels.
- Not-found page.

**Optional (only if time allows)**

- Dark mode toggle remembered between visits.
- Unit tests for the date and statistics logic.

**Deliberately left out**

- Accounts, login, sync between devices, backend (not allowed and not needed).
- Reminders / notifications.
- Habits with counts per day (e.g. "8 glasses of water") — a day is simply done or
  not done. This keeps check-ins boolean and the logic simple.
- Charts libraries, custom schedules (e.g. "Mon/Wed/Fri only"), public API.

## 3. User journey

1. First visit → dashboard is empty → user clicks **Load sample habits** or
   **Create habit**.
2. User fills in the habit form (title, category, frequency, target) → validation errors
   are shown next to the fields → on success they return to the habit list with a
   confirmation message.
3. Every day the user opens the dashboard and ticks the habits done today. Progress
   rings and streaks update immediately.
4. In the **Week** view the user moves between weeks and fills in days they forgot.
5. In **Habits** the user edits a habit, pauses it during a holiday, archives it when it
   is no longer relevant, or deletes it permanently (with confirmation).
6. Closing and reopening the browser keeps everything (localStorage).

## 4. Application structure

### Routes (React Router)

| Path | Page | Responsibility |
| --- | --- | --- |
| `/` | `DashboardPage` | Today's checklist, today/week progress, streaks, empty state + sample data |
| `/week` | `WeekPage` | Grid of active habits × 7 days, previous/next week, weekly totals |
| `/habits` | `HabitsPage` | Manage habits in tabs (Active / Paused / Archived) |
| `/habits/new`, `/habits/:habitId/edit` | `HabitEditorPage` | One page for creating and editing (same form) |
| `*` | `NotFoundPage` | Friendly message + links back |

That is four screens plus the not-found page (the editor has two paths but is one page).

### Reusable components (`src/components`)

- `Layout` — app bar, navigation, theme toggle, page container (`<Outlet />`).
- `HabitForm` — controlled form; receives `initialValues`, `onSubmit`, `onCancel`.
- `HabitCheckItem` — one habit row on the dashboard (checkbox, streak, week progress).
- `HabitCard` — one habit in the manage list with action buttons.
- `WeekGrid` — table of habits × days with checkboxes.
- `WeekNavigator` — previous / current / next week controls.
- `ProgressRing` — circular progress with a percentage in the middle.
- `ProgressBar` — labelled linear progress.
- `StatCard` — small card with a title, value and optional progress ring.
- `CategoryChip`, `StreakBadge` — small display components.
- `EmptyState` — icon, title, text and an optional action.
- `ConfirmDialog` — confirmation before destructive actions.

### Shared state

- `HabitsContext` + `useReducer` (`habitsReducer`) holds `habits` and `checkIns` because
  every page reads and changes them. Actions: `ADD_HABIT`, `UPDATE_HABIT`, `SET_STATUS`,
  `DELETE_HABIT`, `TOGGLE_CHECK_IN`, `LOAD_SAMPLE`.
- The reducer is a pure function so it can be unit-tested and always returns new
  objects/arrays (immutable updates).
- Theme mode (light/dark) is kept in `App` with the `useLocalStorage` hook and passed to
  `Layout` through props.

### Custom Hooks

- `useLocalStorage(key, initialValue)` — like `useState` but persisted; reports errors.
- `useWeekNavigation()` — current week offset, the 7 dates of the week, prev/next/today.
- `useHabits()` — reads the context (throws a clear error outside the provider).

### Folders

```
src/
  components/   reusable UI
  pages/        route-level screens
  context/      HabitsContext + reducer
  hooks/        custom hooks
  services/     localStorage + sample data loading
  utils/        dates, statistics, validation (pure functions + tests)
  data/         bundled JSON (categories, sample habits)
  theme/        MUI theme
```

## 5. Data model

### Habit

| Field | Type | Rules |
| --- | --- | --- |
| `id` | string | generated with `crypto.randomUUID()` |
| `title` | string | required, 2–50 characters after trimming, unique among non-archived habits (case-insensitive) |
| `category` | string | one of the ids in `categories.json` |
| `frequency` | `"daily"` \| `"weekly"` | required |
| `target` | number | completions per week. Daily → always 7. Weekly → whole number 1–6 |
| `status` | `"active"` \| `"paused"` \| `"archived"` | new habits are `active` |
| `createdAt` | string `YYYY-MM-DD` | set on creation; days before it cannot be ticked |

### Check-in

| Field | Type | Rules |
| --- | --- | --- |
| `habitId` | string | must reference an existing habit |
| `date` | string `YYYY-MM-DD` | not in the future, not before `createdAt`; one per habit per day |

**Relationship:** one habit → many check-ins. Deleting a habit deletes its check-ins.

**Derived values (never stored):** current streak, done-this-week, weekly percentage,
today's progress, overall completion rate. They are calculated from check-ins every
render, so they can never get out of sync.

### Example

```json
{
  "habits": [
    { "id": "a1", "title": "Read 20 pages", "category": "learning",
      "frequency": "daily", "target": 7, "status": "active", "createdAt": "2026-11-01" },
    { "id": "b2", "title": "Go to the gym", "category": "fitness",
      "frequency": "weekly", "target": 3, "status": "active", "createdAt": "2026-11-01" }
  ],
  "checkIns": [
    { "habitId": "a1", "date": "2026-11-28" },
    { "habitId": "b2", "date": "2026-11-27" }
  ]
}
```

### Streak rules

- **Daily habit:** number of consecutive days with a check-in, counting back from today.
  If today is not ticked yet the count starts from yesterday (the day is not over).
- **Weekly habit:** number of consecutive weeks (Monday–Sunday) where check-ins ≥ target.
  The current week only counts once the target is reached; until then counting starts
  from last week.

## 6. Data source

- **No public API** — it is not needed for this idea.
- **Bundled JSON:** `src/data/categories.json` (read-only list) and
  `src/data/sampleHabits.json` (starter content). Sample check-ins are stored as
  "days ago" numbers and converted to real dates when loaded, so the demo always looks
  current.
- **localStorage:** key `habit-tracker:data` stores `{ habits, checkIns }`;
  key `habit-tracker:theme` stores the theme mode.
- **States:**
  - Loading — sample JSON is loaded with a dynamic `import()`, so the button shows a
    spinner while it loads.
  - Empty — no habits yet; no active habits; nothing in a tab.
  - Success — snackbar after saving / deleting; "All done for today" message.
  - Error — corrupted or unavailable localStorage (alert, app keeps working in memory),
    sample loading failure, unknown habit id in the edit URL, form validation errors.

## 7. Interface plan

### Wireframes

Dashboard (desktop):

```
+--------------------------------------------------------------+
| ✓ Habit Tracker        Today   Week   Habits         [☾]     |
+--------------------------------------------------------------+
| Today, Sunday 29 November                                    |
| +-----------+  +-----------+  +-----------+                  |
| | Today 2/3 |  | Week 60%  |  | Best 🔥 5 |                  |
| |   (67%)   |  |   (ring)  |  |  streak   |                  |
| +-----------+  +-----------+  +-----------+                  |
|                                                              |
| [x] Read 20 pages   Learning   🔥 5   ▓▓▓▓▓░░ 5/7            |
| [ ] Go to the gym   Fitness    🔥 2   ▓▓░░░░░ 1/3            |
+--------------------------------------------------------------+
```

Week view:

```
| < Previous |  24 – 30 Nov 2026  | Next > | This week |
| Habit          Mon Tue Wed Thu Fri Sat Sun   Done   |
| Read 20 pages  [x] [x] [ ] [x] [x] [x] [ ]   5/7    |
| Go to the gym  [ ] [x] [ ] [ ] [ ] [ ] [ ]   1/3    |
| Week progress ▓▓▓▓▓▓░░░ 60%                         |
```

Mobile: navigation buttons show icons only, the stat cards stack in one column, the
week table scrolls horizontally inside its own container (the page itself does not).

### Planned Material UI components

`AppBar`, `Toolbar`, `Button`, `IconButton`, `Container`, `Card`, `CardContent`,
`Checkbox`, `TextField` (incl. `select`), `MenuItem`, `ToggleButtonGroup`, `Tabs`,
`Table*`, `LinearProgress`, `CircularProgress`, `Chip`, `Alert`, `Snackbar`, `Dialog`,
`Tooltip`, `Stack`, `Box`, `Typography`.

Theme: one `createAppTheme(mode)` function with a primary green (growth) and a secondary
colour; light and dark palettes; rounded corners.

## 8. Accessibility plan

- **Keyboard:** only native, focusable MUI controls (buttons, checkboxes, links); visible
  focus outline; dialogs trap focus (MUI default) and close with Escape.
- **Labels:** every form field has a `label`; every checkbox has an `aria-label` such as
  "Mark Read 20 pages as done on Monday 24 November"; icon buttons have `aria-label`.
- **Headings:** one `h1` per page, then `h2` for sections.
- **Contrast:** use MUI default palette contrast; status not shown by colour alone
  (text "5/7", "Paused" chip, icons with labels).
- **Alternative text:** icons are decorative (`aria-hidden`) when there is text next to
  them; progress components expose `aria-valuenow` and a text label.
- **Validation feedback:** errors appear as helper text under the field (linked with
  `aria-describedby` by MUI), the field is marked `aria-invalid`, and an alert summarises
  that the form has errors.
- `lang="en"` on the document, `<main>` and `<nav>` landmarks.

## 9. Testing plan

**Automated (Vitest) — pure logic**

- Date helpers: ISO formatting uses local time, `startOfWeek` returns Monday (also for a
  Sunday), adding days across month/year boundaries.
- Streaks: none, today ticked, today not ticked but yesterday ticked, a gap breaks the
  streak, weekly streak with target met / not met in the current week.
- Weekly progress capped at 100 %; overall weekly summary.
- Validation: empty / too long title, duplicate title, weekly target outside 1–6.
- Reducer: toggle adds then removes a check-in, delete removes the habit and its
  check-ins, state objects are new (immutability).

**Manual user journeys**

- First visit empty state → load sample habits → data appears.
- Create, edit, pause, resume, archive, restore, delete a habit.
- Tick today on the dashboard, refresh the page — still ticked.
- Week view: previous/next, future days and days before creation are disabled.
- Unknown URL → not-found page; `/habits/unknown/edit` → "habit not found".
- Keyboard-only run through the main journey; mobile width (375 px).
- Corrupted localStorage value → error alert instead of a crash.

## 10. Task breakdown

1. Project setup (Vite, React Router, MUI, Vitest), remove starter files.
2. Date, statistics and validation utilities with unit tests.
3. Storage service, `useLocalStorage`, reducer and context.
4. Theme, layout, routing and not-found page.
5. Habit form and editor page (create + edit).
6. Habits management page (tabs, pause, archive, delete).
7. Dashboard with progress components and sample data.
8. Week view with navigation.
9. Accessibility and responsive pass, edge states.
10. README, screenshots, final check (`npm run build`, fresh install).

## 11. Changes during development

| # | Change | Reason |
| --- | --- | --- |
| 1 | Used the current package versions (React 19, React Router 7, Material UI 9, Vite 8, Vitest 5). Props such as `inputProps` became `slotProps`. | `npm create vite` and `npm install` gave these versions; older APIs are deprecated. |
| 2 | Frequency uses a `RadioGroup` instead of the planned `ToggleButtonGroup`. | Radios are a native form control with a `fieldset`/`legend`, and they work with the same `handleChange` as the other fields. |
| 3 | The selected tab on the Habits page is stored in the URL (`/habits?status=paused`). | A refresh keeps the tab, and the editor can send the user back to the right tab after saving. |
| 4 | Delete is only offered for archived habits (and still asks for confirmation). | A two-step "archive, then delete" lifecycle makes it hard to delete data by accident. |
| 5 | The Week view only shows habits that existed in the selected week. | Found while testing: in older weeks, habits created later appeared with every day disabled and lowered the weekly percentage. |
| 6 | Unreadable saved data is copied to `habit-tracker:data-backup` before the app starts empty. | Without this, the first save would overwrite the broken data and it would be lost. |
| 7 | Each page sets its own `<title>` (React 19 renders it into `<head>`). | Screen-reader users and browser tabs can tell the pages apart. |
| 8 | Raised Vite's chunk size warning to 700 kB. | Material UI makes the bundle ≈620 kB (≈195 kB gzipped), which is expected for this stack. |
| 9 | Two `oxlint-disable-next-line react/set-state-in-effect` comments. | Saving to localStorage is a real "sync with an external system" effect; state is only set when saving fails. |

## 12. Completion evidence

### Screenshots

| Desktop | Mobile (375 px) |
| --- | --- |
| ![Dashboard on desktop](screenshots/desktop-dashboard.jpg) | ![Dashboard on mobile](screenshots/mobile-dashboard.jpg) |
| ![Week view on desktop](screenshots/desktop-week.jpg) | ![Week view on mobile](screenshots/mobile-week.jpg) |

### Plan vs. final result

- **Routes:** delivered as planned — Today, Week, Habits, Habit editor (create/edit) and
  a not-found page; an unknown id in the edit URL shows a "Habit not found" state.
- **Data model and derived statistics:** as planned. Streaks, weekly progress, today's
  progress and all-time completion are calculated in `src/utils/stats.js`; nothing derived
  is saved.
- **Shared state:** `HabitsProvider` + `habitsReducer` as planned. The planned
  `useLocalStorage` and `useWeekNavigation` hooks were built; `useHabits` reads the context.
- **States:** loading (sample data button), empty (first visit, no active habits, empty
  tabs, empty week), success (snackbars, "all done today") and error (storage, sample
  loading, unknown habit, form validation) are all implemented.
- **Accessibility:** labels on every control, one `h1` per page, skip link, `nav`/`main`
  landmarks, keyboard-only use possible, focus moves to the first invalid field.
- **Testing:** 35 unit tests pass (`npm test`). The manual journeys from section 9 were
  checked in the browser: sample data, create with validation errors, tick and refresh,
  week navigation with disabled days, archive and delete with confirmation, not-found
  page, mobile width without horizontal page scroll, dark mode, and corrupted storage.
- **Not done (optional / out of scope):** export/import of data, reminders, counts per day.
