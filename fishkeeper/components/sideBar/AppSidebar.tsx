'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { styled } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import { Box, List, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DashboardTwoToneIcon from '@mui/icons-material/DashboardTwoTone';
import ScienceTwoToneIcon from '@mui/icons-material/ScienceTwoTone';
import SetMealTwoToneIcon from '@mui/icons-material/SetMealTwoTone';
import PetsTwoToneIcon from '@mui/icons-material/PetsTwoTone';
import ChecklistTwoToneIcon from '@mui/icons-material/ChecklistTwoTone';
import SaveAsTwoToneIcon from '@mui/icons-material/SaveAsTwoTone';
import Inventory2TwoToneIcon from '@mui/icons-material/Inventory2TwoTone';
import { useSession } from 'next-auth/react';
import { canManageData } from '@/constants/enum/role.enum';
import SidebarItem from './SidebarItem';
import SidebarDecor from './SidebarDecor';
import Link from 'next/link';

const SIDEBAR_STORAGE_KEY = 'sidebar_open';
const SIDEBAR_CHANGE_EVENT = 'sidebar-preference-change';
const NAV_ITEMS = [
  { label: 'Dashboard', href: '/', icon: <DashboardTwoToneIcon /> },
  { label: 'Mes Aquariums', href: '/aquariums', icon: <SetMealTwoToneIcon /> },
  { label: "Paramètres de l'eau", href: '/eau', icon: <ScienceTwoToneIcon /> },
  { label: 'Faune et flore', href: '/faune', icon: <PetsTwoToneIcon /> },
  { label: 'Maintenance & Tâches', href: '/maintenance', icon: <ChecklistTwoToneIcon /> },
  { label: 'Matériel', href: '/materiel', icon: <Inventory2TwoToneIcon /> },
  { label: 'Gestion des données', href: '/data', icon: <SaveAsTwoToneIcon />, adminOnly: true },
];

const Drawer = styled(MuiDrawer, { shouldForwardProp: (p) => p !== 'open' })<{ open: boolean }>(
  ({ theme, open }) => ({
    width: open ? "15.5rem ": "4.5rem",
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    '& .MuiDrawer-paper': {
      position: 'sticky', 
      top: '6rem',
      width: open ? "15.5rem" : "4.5rem",
      height: 'calc(100vh - 6rem)',
      paddingRight: '0.5rem',
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.enteringScreen,
      }),
      background: 'linear-gradient(160deg, #04101a 0%, #082032 50%, #061926 100%)',
      color: '#8fa0b5',
      overflowX: 'hidden',
      border: 'none',
      boxSizing: 'border-box',
      '& > *:not(.sidebar-decor)': { position: 'relative', zIndex: 1 },
    },
  })
);

export default function AppSidebar() {
  const open = React.useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener('storage', onStoreChange);
      window.addEventListener(SIDEBAR_CHANGE_EVENT, onStoreChange);

      return () => {
        window.removeEventListener('storage', onStoreChange);
        window.removeEventListener(SIDEBAR_CHANGE_EVENT, onStoreChange);
      };
    },
    () => window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true',
    () => false,
  );
  const pathname = usePathname();
  const { data: session } = useSession();
  const visibleItems = NAV_ITEMS.filter(
    (item) => !('adminOnly' in item) || canManageData(session?.user.role),
  );

  const toggleDrawer = () => {
    const nextState = !open;
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(nextState));
    window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
  };

  return (
    <Drawer variant="permanent" open={open}>
      <SidebarDecor open={open} />

      <Box sx={{ display: 'flex', justifyContent: open ? 'flex-end' : 'center', p: 1 }}>
        <IconButton onClick={toggleDrawer} sx={{ color: '#8fa0b5' }}>
          {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Box>

      {/* Liste des liens */}
      <List disablePadding>
        {visibleItems.map((item) => (
          <SidebarItem
            key={item.href}
            label={item.label}
            href={item.href}
            icon={item.icon}
            open={open}
            pathname={pathname}
          />
        ))}
      </List>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          mt: 'auto',
          p: 2,
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          fontSize: '0.75rem',
          color: '#8fa0b5',
        }}
      >
        {open ? (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justify: 'center',
              alignItems: 'center',
              gap: 1,
              '& a': {
                color: '#8fa0b5',
                textDecoration: 'none',
                transition: 'color 0.2s ease',
                '&:hover': {
                  color: '#ffffff',
                },
              },
            }}
          >
            <Link href="/cgu">CGU</Link>
            <span>•</span>
            <Link href="/credits">Crédits</Link>
            <span>•</span>
            <Link href="/mentions-legales">Mentions Légales</Link>
          </Box>
        ) : (
          <Box sx={{ opacity: 0.6, fontSize: '0.85rem' }}>©</Box>
        )}
      </Box>
    </Drawer>
  );
}