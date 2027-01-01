import { lazy, Suspense, useMemo } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { CssBaseline, ThemeProvider, useMediaQuery } from '@mui/material';
import { buildTheme } from './theme/theme';
import { useAppStore } from './store/useAppStore';
import Layout from './components/Layout';
import PageLoader from './components/PageLoader';
import Home from './pages/Home';

const Test = lazy(() => import('./pages/Test'));
const Results = lazy(() => import('./pages/Results'));
const Filieres = lazy(() => import('./pages/Filieres'));
const FiliereDetail = lazy(() => import('./pages/FiliereDetail'));
const Ecoles = lazy(() => import('./pages/Ecoles'));
const Mentors = lazy(() => import('./pages/Mentors'));
const Guide = lazy(() => import('./pages/Guide'));
const Profile = lazy(() => import('./pages/Profile'));
const BecomeMentor = lazy(() => import('./pages/BecomeMentor'));
const Messages = lazy(() => import('./pages/Messages'));
const Thread = lazy(() => import('./pages/Thread'));
const Admin = lazy(() => import('./pages/Admin'));
const Charte = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Charte })));
const Confidentialite = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Confidentialite })));
const MentionsLegales = lazy(() => import('./pages/Legal').then((m) => ({ default: m.MentionsLegales })));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  const themeMode = useAppStore((s) => s.themeMode);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const mode = themeMode === 'system' ? (prefersDark ? 'dark' : 'light') : themeMode;
  const theme = useMemo(() => buildTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="test" element={<Test />} />
              <Route path="resultats" element={<Results />} />
              <Route path="filieres" element={<Filieres />} />
              <Route path="filieres/:id" element={<FiliereDetail />} />
              <Route path="ecoles" element={<Ecoles />} />
              <Route path="mentors" element={<Mentors />} />
              <Route path="guide" element={<Guide />} />
              <Route path="devenir-mentor" element={<BecomeMentor />} />
              <Route path="messages" element={<Messages />} />
              <Route path="messages/:id" element={<Thread />} />
              <Route path="admin" element={<Admin />} />
              <Route path="charte" element={<Charte />} />
              <Route path="confidentialite" element={<Confidentialite />} />
              <Route path="mentions-legales" element={<MentionsLegales />} />
              <Route path="profil" element={<Profile />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
