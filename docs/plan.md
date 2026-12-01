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
```
- **Relationships:** Each habit stores its own array of ISO date strings (`YYYY-MM-DD`) in `completedDates`. Streaks and weekly percentages are never stored in state; they are computed on render via pure functions in `src/utils/habitStats.js`.
- **Validation Rules:**
  - `title`: Required, trimmed string, 3–60 characters.
  - `category`: Required, selected from predefined list (`Health`, `Learning`, `Productivity`, `Mindfulness`, `Fitness`).
  - `frequency`: Required (`Daily` or `Flexible`).
  - `targetPerWeek`: Required integer between `1` and `7`.

## 6. Data Source & Edge States
- **Starter Data:** `src/data/starterHabits.json` provides read-only initial habits when `localStorage` has no saved key (`habit_tracker_v1`).
- **Persistence:** User edits are persisted to `localStorage` via `useLocalStorage`.
- **Edge States:**
  - *Loading state:* Brief simulated initialization state while reading/validating `localStorage` on mount.
  - *Empty state:* Displayed when all habits are archived, a category filter matches zero habits, or the archive list is empty.
  - *Error state:* Handles corrupted JSON in `localStorage` gracefully by falling back to starter data and showing a dismissible warning alert.

## 7. Interface Plan
- **Framework:** Material UI (MUI v6) with a custom theme (`src/theme/theme.js`) supporting Light and Dark modes.
- **Responsive Layout:**
  - Desktop (`md+`): 2-column grid for habit cards and horizontal 7-day check-in buttons.
  - Mobile (`xs`/`sm`): Single-column stacked cards with compact day pills (`Mon`–`Sun`) sized for touch targets.

### 7.1 Wireframes and planned components (added during the final review)
> The original plan did not include sketches. They were added during the review to
> document the layout that was built; the original text above is unchanged.

Dashboard (desktop):

```
+--------------------------------------------------------------------+
| ✓ HabitFlow              [Dashboard] [+ New Habit] [Archive] [☾]   |
+--------------------------------------------------------------------+
| Weekly Dashboard                          [Reset Demo] [+ New Habit]|
| +----------------+  +----------------+  +----------------+          |
| | Completed Today|  | Weekly Goal    |  | Top Active     |          |
| |     2 / 3      |  | 35%  ▓▓▓░░░░   |  | Streak 2 weeks |          |
| +----------------+  +----------------+  +----------------+          |
| (All) (Health) (Learning) (Productivity) (Fitness) (Mindfulness)    |
| +---------------------------+  +---------------------------+        |
| | Learning  Daily      🔥4d ⋮|  | Health  Daily        🔥2d ⋮|        |
| | Read 20 pages             |  | Drink 2L of water         |        |
| | [Mon][Tue][Wed]...[Sun]   |  | [Mon][Tue][Wed]...[Sun]   |        |
| | Weekly target 2/5  ▓▓░ 40%|  | Weekly target 1/7  ▓░ 14% |        |
| +---------------------------+  +---------------------------+        |
+--------------------------------------------------------------------+
```

Mobile: the navigation shows icons only, summary cards and habit cards stack in
one column, the 7 day buttons stay in one row.

Material UI components: `AppBar`, `Toolbar`, `Container`, `Stack`, `Grid`, `Card`,
`CardContent`, `Chip`, `Button`, `IconButton`, `ButtonBase`, `Menu`, `MenuItem`,
`TextField` (text, number, select), `LinearProgress`, `CircularProgress`, `Alert`,
`Snackbar`, `Dialog`, `Tooltip`, `Typography`.

## 8. Accessibility Plan
- Semantic HTML landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`).
- Accessible `aria-label` and `aria-pressed` attributes on every icon button and day toggle.
- Visible focus outlines and keyboard-navigable controls (`Tab`, `Enter`, `Space`), plus a skip-to-main-content link.
- Form inputs paired with explicit labels and helper text error messages.
- High-contrast color palette meeting WCAG AA standards.

## 9. Testing Plan
- **User Journeys:** Create habit -> verify persistence on reload -> toggle check-ins across multiple days -> verify streak and percentage math -> edit habit -> pause/archive/restore -> visit invalid URL to test 404 page.
- **Edge Cases:**
  - Streak calculation when today is not yet completed (should still count consecutive days ending yesterday).
  - Streak reset when yesterday and today are both missed.
  - Corrupted `localStorage` string recovery.
  - Form submission blocked with clear messages when title is empty or target is out of range (`< 1` or `> 7`).

## 10. Task Breakdown
1. Initialize Vite + React project, folder structure, and `docs/plan.md`.
2. Create starter JSON data, date utilities, and derived statistics functions.
3. Implement `useLocalStorage` hook and `HabitContext` reducer.
4. Configure Material UI theme and `Layout` navigation shell.
5. Build `DashboardPage`, `WeeklySummary`, `HabitCard`, and `EmptyState`.
6. Build `HabitFormPage` (create & edit), `ArchivePage`, and `NotFoundPage`.
7. Test responsiveness, accessibility, edge cases, and finalize `README.md` + screenshots.

## 11. Changes During Development
- **Dynamic Relative Offsets in Starter JSON:** Instead of hardcoding fixed calendar dates in `src/data/starterHabits.json`, starter habits store `relativeOffsets` (e.g., `-2, -1, 0`) that are converted into local `YYYY-MM-DD` dates on first launch. This ensures the current Monday–Sunday week always shows meaningful sample check-ins and streaks regardless of when the app is evaluated.
- **Local Date Formatting (`toLocalDateString`):** Implemented custom local date formatting instead of `Date.prototype.toISOString()` to avoid UTC timezone shifts around midnight.
- **Material Icon Imports:** Replaced a few icon variants (`PauseCircleOutline`, `PlayCircleOutline`, `CheckCircleOutline`, `DeleteOutline`) with standard icons (`Pause`, `PlayArrow`, `CheckCircle`, `Delete`) for reliable resolution across Material Icons builds.

### Changes made during the final review

| Change | Reason |
| --- | --- |
| Material UI **v9** is used, not v6 as written in section 7. Layout props on `Stack` (`alignItems`, `flexWrap`, `justifyContent`) moved into `sx`, and `inputProps` became `slotProps.htmlInput`. | In MUI v9 the old props are passed to the DOM and caused React errors in the console; `maxLength`/`min`/`max` were not applied. |
| Navigation buttons show icons only on small screens (text kept in `aria-label`). | At 375 px the Archive button and theme toggle were pushed off-screen. |
| The simulated 250 ms loading timer was replaced by a real asynchronous load of the starter JSON (`import()`), with a loading state and an error state. | The loading state should reflect real work, not an artificial delay. |
| `Reset Demo` and `Delete` now ask for confirmation (`ConfirmDialog`). | Both actions remove data permanently. |
| Flexible habits count their streak in **weeks** where the target was reached; daily habits keep counting days. | Previously the frequency field did not change any calculation. |
| `HabitContext.jsx` was split into `habitContext.js`, `HabitProvider.jsx`, `habitReducer.js` and `hooks/useHabits.js`; starter data moved to `services/starterData.js`. | Clearer responsibilities, a pure reducer file, and no lint warnings for mixed exports. |
| The form became a reusable `HabitForm` component, initialised from props instead of a `useEffect`, with validation in `utils/habitValidation.js` and focus on the first invalid field. | Avoids an extra render with empty values and improves accessibility. |
| New reusable `ProgressBar` component used by `HabitCard` and `WeeklySummary`. | The progress bar was duplicated in two places. |
| Removed unused Vite starter files (`App.css`, `index.css`, `src/assets/*`, `public/icons.svg`), the `@vitejs/devtools` plugin, and replaced the Vite favicon. | Required by the repository rules: no unused starter files. |
| Raised Vite's chunk size warning limit to 700 kB. | Material UI makes the bundle about 580 kB (about 180 kB gzipped), which is expected. |

## 12. Completion Evidence
- **Desktop & Mobile Screenshots:**

  | Desktop | Mobile (375 px) |
  | --- | --- |
  | ![Dashboard on desktop](screenshots/desktop-dashboard.jpg) | ![Dashboard on mobile](screenshots/mobile-dashboard.jpg) |
  | | ![Habit form on mobile](screenshots/mobile-form.jpg) |

- **Comparison Between Plan and Final Result:**
  - All planned routes (`/`, `/habits/new`, `/habits/:id/edit`, `/archive`, `*`), the `useLocalStorage` custom hook, the Context + `useReducer` state and the derived streak/percentage calculations were implemented as planned.
  - Reusable components grew from the planned four (`Layout`, `WeeklySummary`, `HabitCard`, `EmptyState`) to seven (`HabitForm`, `ProgressBar`, `ConfirmDialog` added during the review).
  - The planned simulated loading state became a real asynchronous load of the starter data.
  - Not implemented: viewing or editing past weeks, automated tests.
  - After the review, `npm run lint` reports no warnings, `npm run build` completes, and the browser console shows no errors on any route.