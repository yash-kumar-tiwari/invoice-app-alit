'use client';

import React, { useState } from 'react';
import { Box, IconButton, Typography, Avatar, Menu, MenuItem, Divider, ListItemIcon, ListItemText } from '@mui/material';
import { Menu as MenuIcon, Brightness4 as DarkIcon, Brightness7 as LightIcon, Notifications as NotificationsIcon, Help as HelpIcon, Person as PersonIcon, Logout as LogoutIcon, Settings as SettingsIcon } from '@mui/icons-material';
import { useAuthStore, useUIStore } from '@/store';
import { useRouter } from 'next/navigation';

export const Header = ({ title }) => {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, toggleSidebar } = useUIStore();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    router.push('/login');
  };

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        py: 1.5,
        backgroundColor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton onClick={toggleSidebar} edge="start" color="inherit" aria-label="menu" sx={{ mr: 1 }}>
          <MenuIcon />
        </IconButton>
        <Typography 
          variant="h6" 
          noWrap 
          sx={{ 
            fontWeight: 700, 
            color: '#37474f',
            display: { xs: 'none', sm: 'block' }
          }}
        >
          Invoice Generator
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <IconButton onClick={toggleTheme} color="inherit" size="small" sx={{ color: '#666666' }}>
          {theme === 'dark' ? <LightIcon /> : <DarkIcon />}
        </IconButton>

        <IconButton color="inherit" size="small" sx={{ color: '#666666' }}>
          <NotificationsIcon fontSize="small" />
        </IconButton>

        <IconButton color="inherit" size="small" sx={{ color: '#666666' }}>
          <HelpIcon fontSize="small" />
        </IconButton>

        <IconButton onClick={handleMenuOpen} size="small" sx={{ ml: 1 }}>
          <Avatar
            sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: 12 }}
            src={user?.logo}
          >
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: { minWidth: 200, mt: 1 },
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle2">
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon>
              <PersonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Profile</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleMenuClose}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default Header;
