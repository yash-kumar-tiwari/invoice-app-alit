'use client';

import { createTheme } from '@mui/material/styles';

const themeOptions = {
  palette: {
    mode: 'light',
    primary: {
      main: '#000000',
      light: '#333333',
      dark: '#000000',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#666666',
      light: '#999999',
      dark: '#333333',
      contrastText: '#ffffff',
    },
    success: {
      main: '#333333',
      light: '#666666',
      dark: '#000000',
    },
    warning: {
      main: '#555555',
      light: '#888888',
      dark: '#333333',
    },
    error: {
      main: '#333333',
      light: '#666666',
      dark: '#000000',
    },
    info: {
      main: '#555555',
      light: '#888888',
      dark: '#333333',
    },
    background: {
      default: '#ffffff',
      paper: '#ffffff',
    },
    text: {
      primary: '#000000',
      secondary: '#666666',
    },
    divider: 'rgba(0, 0, 0, 0.12)',
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
    },
    body2: {
      fontSize: '0.875rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 4,
  },
  shadows: [
    'none',
    '0 1px 3px rgba(0,0,0,0.08)',
    '0 1px 6px rgba(0,0,0,0.08)',
    '0 2px 8px rgba(0,0,0,0.08)',
    '0 2px 12px rgba(0,0,0,0.08)',
    '0 4px 16px rgba(0,0,0,0.08)',
    '0 4px 20px rgba(0,0,0,0.08)',
    '0 6px 24px rgba(0,0,0,0.08)',
    '0 6px 28px rgba(0,0,0,0.08)',
    '0 8px 32px rgba(0,0,0,0.08)',
    '0 8px 36px rgba(0,0,0,0.08)',
    '0 10px 40px rgba(0,0,0,0.08)',
    '0 10px 44px rgba(0,0,0,0.08)',
    '0 12px 48px rgba(0,0,0,0.08)',
    '0 12px 52px rgba(0,0,0,0.08)',
    '0 14px 56px rgba(0,0,0,0.08)',
    '0 14px 60px rgba(0,0,0,0.08)',
    '0 16px 64px rgba(0,0,0,0.08)',
    '0 16px 68px rgba(0,0,0,0.08)',
    '0 18px 72px rgba(0,0,0,0.08)',
    '0 18px 76px rgba(0,0,0,0.08)',
    '0 20px 80px rgba(0,0,0,0.08)',
    '0 20px 84px rgba(0,0,0,0.08)',
    '0 22px 88px rgba(0,0,0,0.08)',
    '0 24px 96px rgba(0,0,0,0.08)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        contained: {
          '&:hover': {
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          boxShadow: '0 1px 6px rgba(0,0,0,0.08)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 4,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 4,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        },
        head: {
          fontWeight: 600,
          backgroundColor: '#f5f5f5',
        },
      },
    },
  },
};

export const createAppTheme = (mode = 'light') => {
  const theme = createTheme({
    ...themeOptions,
    palette: {
      ...themeOptions.palette,
      mode,
      ...(mode === 'dark' ? {
        background: {
          default: '#121212',
          paper: '#1e1e1e',
        },
        text: {
          primary: '#ffffff',
          secondary: '#b0b0b0',
        },
        divider: 'rgba(255, 255, 255, 0.12)',
      } : {}),
    },
  });

  return theme;
};

export default createAppTheme;
