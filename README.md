# HabitFlow — Weekly Habit Tracker

A focused, responsive web application for defining recurring habits, logging daily completions across the current week (Monday–Sunday), and tracking consecutive streaks and weekly target progress without complex health-platform overhead.

## Purpose & Key Features

- **Weekly Check-In Grid:** Toggle daily completions for the current week (Monday–Sunday) directly from the dashboard.
- **Derived Statistics (No Stale Counters):** Current consecutive streaks (in days) and weekly target percentages are computed dynamically from stored completion dates (`YYYY-MM-DD`) rather than saved separately.
- **Habit Lifecycle Management:** Create new habits, edit existing goals, pause/resume habits without losing history, and archive or restore habits.
- **Category Filtering & Summary Metrics:** Filter dashboard habits by category (`Health`, `Learning`, `Productivity`, `Fitness`, `Mindfulness`) and monitor daily completions, weekly goal rate, and top active streak.
- **Responsive Accessible UI:** Built with Material UI (Light & Dark modes), semantic HTML landmarks, keyboard navigation, and descriptive ARIA labels.
- **Local Persistence:** Automatically saves all user changes in `localStorage`, seeded with starter JSON data on first launch.

## Tech Stack

- **React 19** + **Vite**
- **React Router** (`BrowserRouter`, `Routes`, `Route`)
- **Material UI (MUI)** + Emotion + Material Icons
- **State Management:** React Context + `useReducer` + custom `useLocalStorage` hook

## Setup & Local Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd habit-tracker