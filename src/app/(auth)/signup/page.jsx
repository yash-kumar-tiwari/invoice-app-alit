'use client';

import React, { useEffect } from 'react';
import { Box, Typography, Link as MuiLink } from '@mui/material';
import { useRouter } from 'next/navigation';
import { SignupForm } from '@/components/forms';
import { useAuthStore } from '@/store';
import Link from 'next/link';

export default function SignupPage() {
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
          height: 61,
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
              <rect x="0" y="0" width="18" height="24" rx="2" fill="#171717"/>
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
              color: '#171717',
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
          py: 4,
          px: 2,
        }}
      >
        <Box sx={{ maxWidth: 896, width: '100%' }}>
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
              Create Your Account
            </Typography>
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 16,
                fontWeight: 400,
                color: '#525252',
              }}
            >
              Set up your company and start invoicing in minutes.
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E5E5',
              borderRadius: 2,
              p: 4,
            }}
          >
            <SignupForm />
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
            }}
          >
            © 2025 InvoiceApp. All rights reserved.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
