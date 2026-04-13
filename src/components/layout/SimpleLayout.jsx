'use client';

import React from 'react';
import { Box, Snackbar, Alert, CssBaseline } from '@mui/material';
import { useUIStore } from '@/store';

export const SimpleLayout = ({ children }) => {
  const { snackbar, hideSnackbar } = useUIStore();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <CssBaseline />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          backgroundColor: '#FAFAFA',
          minHeight: '100vh',
        }}
      >
        {children}
      </Box>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={6000}
        onClose={hideSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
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

export default SimpleLayout;
