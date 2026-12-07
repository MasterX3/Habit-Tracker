import { CssBaseline, ThemeProvider } from '@mui/material'
import { useMemo } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { HabitsProvider } from './context/HabitsProvider.jsx'
import { useLocalStorage } from './hooks/useLocalStorage.js'
import DashboardPage from './pages/DashboardPage.jsx'
import HabitEditorPage from './pages/HabitEditorPage.jsx'
import HabitsPage from './pages/HabitsPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import WeekPage from './pages/WeekPage.jsx'
import { THEME_KEY } from './services/storage.js'
import { createAppTheme } from './theme/theme.js'

export default function App() {
  // Theme mode is remembered between visits with the reusable useLocalStorage hook.
  const [mode, setMode] = useLocalStorage(THEME_KEY, 'light')
  const theme = useMemo(() => createAppTheme(mode), [mode])

  const toggleMode = () => setMode(mode === 'light' ? 'dark' : 'light')

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HabitsProvider>
        <BrowserRouter>
          <Routes>
            {/* Layout route: every page below is shown inside <Layout>'s <Outlet /> */}
            <Route element={<Layout mode={mode} onToggleMode={toggleMode} />}>
              <Route index element={<DashboardPage />} />
              <Route path="week" element={<WeekPage />} />
              <Route path="habits" element={<HabitsPage />} />
              {/* The same editor page is used to create and to edit a habit */}
              <Route path="habits/new" element={<HabitEditorPage />} />
              <Route path="habits/:habitId/edit" element={<HabitEditorPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </HabitsProvider>
    </ThemeProvider>
  )
}
