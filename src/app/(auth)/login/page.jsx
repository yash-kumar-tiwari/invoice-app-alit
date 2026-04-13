'use client';

import React, { useEffect } from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { useRouter } from 'next/navigation';
import { LoginForm } from '@/components/forms';
import { useAuthStore } from '@/store';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FAFAFA',
      }}
    >
      <Box
        component="header"
        sx={{
          width: '100%',
          height: 77,
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E5E5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 18,
              height: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="18" height="24" viewBox="0 0 18 24" fill="none">
              <rect x="0" y="0" width="18" height="24" rx="2" fill="#262626"/>
              <rect x="3" y="4" width="12" height="2" fill="white"/>
              <rect x="3" y="9" width="12" height="2" fill="white"/>
              <rect x="3" y="14" width="8" height="2" fill="white"/>
              <rect x="3" y="19" width="10" height="2" fill="white"/>
            </svg>
          </Box>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 20,
              fontWeight: 400,
              color: '#262626',
            }}
          >
            InvoiceApp
          </Typography>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          py: 6,
          px: 2,
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 448 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 30,
                fontWeight: 400,
                color: '#171717',
                mb: 1,
              }}
            >
              Welcome Back
            </Typography>
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 16,
                fontWeight: 400,
                color: '#525252',
              }}
            >
              Log in to your account.
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E5E5',
              boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
              borderRadius: '8px',
              p: 3,
            }}
          >
            <LoginForm />
          </Box>
        </Box>
      </Box>

      <Box
        component="footer"
        sx={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          py: 3,
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              fontWeight: 400,
              color: '#737373',
              mb: 1,
            }}
          >
            © 2025 InvoiceApp. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3 }}>
            <MuiLink
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: 400,
                color: '#737373',
                cursor: 'pointer',
                textDecoration: 'none',
                '&:hover': { color: '#525252' },
              }}
            >
              Privacy Policy
            </MuiLink>
            <MuiLink
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: 400,
                color: '#737373',
                cursor: 'pointer',
                textDecoration: 'none',
                '&:hover': { color: '#525252' },
              }}
            >
              Terms of Service
            </MuiLink>
            <MuiLink
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 14,
                fontWeight: 400,
                color: '#737373',
                cursor: 'pointer',
                textDecoration: 'none',
                '&:hover': { color: '#525252' },
              }}
            >
              Support
            </MuiLink>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
