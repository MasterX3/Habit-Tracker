import { useMemo } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { buildAppTheme } from './theme/theme';
import { useLocalStorage } from './hooks/useLocalStorage';
import { HabitProvider } from './context/HabitProvider';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import HabitFormPage from './pages/HabitFormPage';
import ArchivePage from './pages/ArchivePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const [themeMode, setThemeMode] = useLocalStorage('habit_tracker_theme', 'light');

  const theme = useMemo(() => buildAppTheme(themeMode), [themeMode]);

  const handleToggleTheme = () => {
    setThemeMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <HabitProvider>
        <BrowserRouter>
          <Layout mode={themeMode} onToggleTheme={handleToggleTheme}>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/habits/new" element={<HabitFormPage />} />
              <Route path="/habits/:id/edit" element={<HabitFormPage />} />
              <Route path="/archive" element={<ArchivePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </HabitProvider>
    </ThemeProvider>
  );
}