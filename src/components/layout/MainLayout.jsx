'use client';

import React, { useState } from 'react';
import { Box, Snackbar, Alert, Slide, CssBaseline } from '@mui/material';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useUIStore } from '@/store';

const drawerWidth = 260;

function SlideTransition(props) {
  return <Slide {...props} direction="up" />;
}

export const MainLayout = ({ children, title }) => {
  const { sidebarOpen } = useUIStore();
  const { snackbar, hideSnackbar } = useUIStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <CssBaseline />
      <Header title={title} />
      <Box sx={{ display: 'flex', flex: 1 }}>
        <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
        
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            ml: { md: sidebarOpen ? `${drawerWidth}px` : 0 },
            transition: 'margin 0.3s ease',
            backgroundColor: 'background.default',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          {children}
        </Box>
      </Box>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={6000}
        onClose={hideSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        TransitionComponent={SlideTransition}
      >
        <Alert
          onClose={hideSnackbar}
          severity={snackbar?.severity || 'info'}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar?.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MainLayout;
