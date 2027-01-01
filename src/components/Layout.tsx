import { useEffect } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Container,
  IconButton,
  Paper,
  Toolbar,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import HomeRounded from '@mui/icons-material/HomeRounded';
import PsychologyRounded from '@mui/icons-material/PsychologyRounded';
import SchoolRounded from '@mui/icons-material/SchoolRounded';
import AccountBalanceRounded from '@mui/icons-material/AccountBalanceRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import GroupsRounded from '@mui/icons-material/GroupsRounded';
import MenuBookRounded from '@mui/icons-material/MenuBookRounded';
import DarkModeRounded from '@mui/icons-material/DarkModeRounded';
import LightModeRounded from '@mui/icons-material/LightModeRounded';
import Logo from './Logo';
import UpdatePrompt from './UpdatePrompt';
import { useAppStore } from '../store/useAppStore';

const NAV = [
  { to: '/', label: 'Accueil', icon: <HomeRounded /> },
  { to: '/test', label: 'Test', icon: <PsychologyRounded /> },
  { to: '/filieres', label: 'Filières', icon: <SchoolRounded /> },
  { to: '/ecoles', label: 'Écoles', icon: <AccountBalanceRounded /> },
  { to: '/guide', label: 'Guide', icon: <MenuBookRounded />, desktopOnly: true },
  { to: '/mentors', label: 'Mentors', icon: <GroupsRounded />, desktopOnly: true },
  { to: '/profil', label: 'Profil', icon: <PersonRounded /> },
];

function activeIndex(pathname: string, items: typeof NAV) {
  const section = pathname === '/resultats' ? '/test' : pathname;
  const idx = items.findIndex((n) => (n.to === '/' ? section === '/' : section.startsWith(n.to)));
  return idx === -1 ? false : idx;
}

export default function Layout() {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const { pathname } = useLocation();
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const dark = theme.palette.mode === 'dark';
  const mobileNav = NAV.filter((n) => !n.desktopOnly);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <Box sx={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 1 }}>
            <Box component={RouterLink} to="/" sx={{ color: 'inherit', textDecoration: 'none', mr: 'auto' }} aria-label="Accueil CAPSULE">
              <Logo />
            </Box>
            {desktop &&
              NAV.map((n, i) => (
                <Button
                  key={n.to}
                  component={RouterLink}
                  to={n.to}
                  color={activeIndex(pathname, NAV) === i ? 'primary' : 'inherit'}
                  sx={{ px: 1.5 }}
                >
                  {n.label}
                </Button>
              ))}
            <Tooltip title={dark ? 'Mode clair' : 'Mode sombre'}>
              <IconButton onClick={() => setThemeMode(dark ? 'light' : 'dark')} color="inherit" aria-label="Changer de thème">
                {dark ? <LightModeRounded /> : <DarkModeRounded />}
              </IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1, pb: desktop ? 6 : 12 }}>
        <Outlet />
      </Box>

      {desktop ? (
        <Box component="footer" sx={{ py: 3, textAlign: 'center', color: 'text.secondary', fontSize: 14, borderTop: 1, borderColor: 'divider' }}>
          CAPSULE · Orientation scolaire au Cameroun · Informations indicatives, vérifie toujours auprès des établissements.
        </Box>
      ) : (
        <Paper
          elevation={0}
          sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 10, borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)' }}
        >
          <BottomNavigation showLabels value={activeIndex(pathname, mobileNav)} sx={{ bgcolor: 'transparent' }}>
            {mobileNav.map((n) => (
              <BottomNavigationAction key={n.to} component={RouterLink} to={n.to} label={n.label} icon={n.icon} sx={{ minWidth: 0 }} />
            ))}
          </BottomNavigation>
        </Paper>
      )}
      <UpdatePrompt />
    </Box>
  );
}
