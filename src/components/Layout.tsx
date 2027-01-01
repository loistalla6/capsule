import { lazy, Suspense, useEffect, useState } from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import {
  AppBar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Container,
  Avatar,
  Divider,
  IconButton,
  Link,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Stack,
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
import ForumRounded from '@mui/icons-material/ForumRounded';
import AdminPanelSettingsRounded from '@mui/icons-material/AdminPanelSettingsRounded';
import VolunteerActivismRounded from '@mui/icons-material/VolunteerActivismRounded';
import LogoutRounded from '@mui/icons-material/LogoutRounded';
import AccountCircleRounded from '@mui/icons-material/AccountCircleRounded';
import Logo from './Logo';
import Analytics from './Analytics';

// Chargés à la demande : ils tirent Firebase, inutile au premier affichage.
const FeedbackDialog = lazy(() => import('./FeedbackDialog'));
const logout = () => import('../firebase/auth').then((m) => m.logout());
import { useAuth } from '../firebase/useAuth';
import type { FeedbackType } from '../firebase/types';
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
  const { user, isAdmin } = useAuth();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [feedback, setFeedback] = useState<FeedbackType | null>(null);
  const closeMenu = () => setMenuAnchor(null);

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
            <Tooltip title={user ? 'Mon compte' : 'Se connecter'}>
              <IconButton onClick={(e) => setMenuAnchor(e.currentTarget)} color="inherit" aria-label="Mon compte">
                {user ? (
                  <Avatar src={user.photoURL ?? undefined} sx={{ width: 30, height: 30, bgcolor: 'primary.main', fontSize: 15 }}>
                    {(user.displayName || user.email || '?')[0].toUpperCase()}
                  </Avatar>
                ) : (
                  <AccountCircleRounded />
                )}
              </IconButton>
            </Tooltip>
            <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} onClick={closeMenu}>
              {user && (
                <MenuItem disabled sx={{ opacity: '1 !important', fontSize: 13 }}>
                  {user.email}
                </MenuItem>
              )}
              <MenuItem component={RouterLink} to="/messages">
                <ListItemIcon>
                  <ForumRounded fontSize="small" />
                </ListItemIcon>
                {user ? 'Mes messages' : 'Se connecter'}
              </MenuItem>
              <MenuItem component={RouterLink} to="/mentors">
                <ListItemIcon>
                  <GroupsRounded fontSize="small" />
                </ListItemIcon>
                Mentors
              </MenuItem>
              <MenuItem component={RouterLink} to="/devenir-mentor">
                <ListItemIcon>
                  <VolunteerActivismRounded fontSize="small" />
                </ListItemIcon>
                Devenir mentor
              </MenuItem>
              {isAdmin && (
                <MenuItem component={RouterLink} to="/admin">
                  <ListItemIcon>
                    <AdminPanelSettingsRounded fontSize="small" />
                  </ListItemIcon>
                  Administration
                </MenuItem>
              )}
              {user && <Divider />}
              {user && (
                <MenuItem onClick={() => logout()}>
                  <ListItemIcon>
                    <LogoutRounded fontSize="small" />
                  </ListItemIcon>
                  Se déconnecter
                </MenuItem>
              )}
            </Menu>
            <Tooltip title={dark ? 'Mode clair' : 'Mode sombre'}>
              <IconButton onClick={() => setThemeMode(dark ? 'light' : 'dark')} color="inherit" aria-label="Changer de thème">
                {dark ? <LightModeRounded /> : <DarkModeRounded />}
              </IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flex: 1, pb: 6 }}>
        <Outlet />
      </Box>

      <Box
        component="footer"
        sx={{ py: 3, px: 2, mb: desktop ? 0 : 8, textAlign: 'center', color: 'text.secondary', fontSize: 14, borderTop: 1, borderColor: 'divider' }}
      >
        <Stack direction="row" sx={{ justifyContent: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1, mb: 1 }}>
          <Link component={RouterLink} to="/guide" color="inherit">Guide des concours</Link>
          <Link component={RouterLink} to="/devenir-mentor" color="inherit">Devenir mentor</Link>
          <Link component="button" color="inherit" onClick={() => setFeedback('avis')}>Donner mon avis</Link>
          <Link component="button" color="inherit" onClick={() => setFeedback('contact')}>Contact</Link>
          <Link component={RouterLink} to="/charte" color="inherit">Charte</Link>
          <Link component={RouterLink} to="/confidentialite" color="inherit">Confidentialité</Link>
          <Link component={RouterLink} to="/mentions-legales" color="inherit">Mentions légales</Link>
        </Stack>
        CAPSULE · Orientation scolaire au Cameroun · Informations indicatives, vérifie toujours auprès des établissements.
      </Box>

      {!desktop && (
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
      {feedback && (
        <Suspense fallback={null}>
          <FeedbackDialog open onClose={() => setFeedback(null)} type={feedback} />
        </Suspense>
      )}
      <Analytics />
      <UpdatePrompt />
    </Box>
  );
}
