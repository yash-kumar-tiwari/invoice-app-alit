'use client';

import React, { useEffect } from 'react';
import { Box, Button, Typography, Avatar, IconButton, Tooltip } from '@mui/material';
import { Logout as LogoutIcon, Inventory as ItemsIcon, Receipt as InvoicesIcon, Settings as SettingsIcon } from '@mui/icons-material';
import { SimpleLayout } from '@/components/layout';
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const getGreetingEmoji = () => {
  const hour = new Date().getHours();
  if (hour < 12) return '🌤️';
  if (hour < 17) return '☀️';
  return '🌙';
};

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated === false) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  if (isAuthenticated === false) {
    return null;
  }

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    {
      title: 'Items',
      subtitle: 'Manage your products & services',
      icon: <ItemsIcon sx={{ fontSize: 40 }} />,
      path: '/items',
      color: '#171717',
      bgColor: '#FFFFFF',
      borderColor: '#E5E5E5',
      hoverBg: '#FAFAFA',
      hoverBorder: '#171717',
    },
    {
      title: 'Invoices',
      subtitle: 'Create & track invoices',
      icon: <InvoicesIcon sx={{ fontSize: 40 }} />,
      path: '/invoices',
      color: '#FFFFFF',
      bgColor: '#171717',
      borderColor: '#171717',
      hoverBg: '#404040',
      hoverBorder: '#404040',
    },
  ];

  return (
    <SimpleLayout>
      <Box sx={{ 
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #FAFAFA 0%, #FFFFFF 100%)',
        px: 3,
        py: 4
      }}>
        {/* Header Section */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: 900,
          mx: 'auto',
          mb: 6,
          mt: 2
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: '#171717',
                fontSize: 20,
                fontWeight: 600,
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              }}
            >
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </Avatar>
            <Box>
              <Typography
                sx={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 24,
                  fontWeight: 600,
                  color: '#171717',
                  lineHeight: 1.2,
                }}
              >
                {getGreeting()}, {user?.firstName || 'there'} {getGreetingEmoji()}
              </Typography>
              <Typography
                sx={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  color: '#737373',
                  mt: 0.5,
                }}
              >
                {user?.companyName || 'Your Company'} · {user?.email}
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Logout">
            <IconButton
              onClick={handleLogout}
              sx={{
                width: 48,
                height: 48,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5E5',
                borderRadius: '12px',
                color: '#737373',
                transition: 'all 0.2s ease',
                '&:hover': {
                  backgroundColor: '#FFF5F5',
                  borderColor: '#EF4444',
                  color: '#EF4444',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Main Content */}
        <Box sx={{ 
          maxWidth: 900,
          mx: 'auto',
        }}>
          {/* Welcome Card */}
          <Box
            sx={{
              background: 'linear-gradient(135deg, #171717 0%, #404040 100%)',
              borderRadius: '20px',
              p: 4,
              mb: 4,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: -50,
                right: -50,
                width: 200,
                height: 200,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.05)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                bottom: -30,
                right: 100,
                width: 100,
                height: 100,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.03)',
              }}
            />
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 28,
                fontWeight: 600,
                color: '#FFFFFF',
                mb: 1,
                position: 'relative',
                zIndex: 1,
              }}
            >
              Welcome to Invoice Generator
            </Typography>
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 16,
                color: 'rgba(255,255,255,0.7)',
                position: 'relative',
                zIndex: 1,
                maxWidth: 500,
              }}
            >
              Create professional invoices and manage your items efficiently. 
              Get started by exploring the options below.
            </Typography>
          </Box>

          {/* Navigation Cards */}
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 18,
              fontWeight: 600,
              color: '#171717',
              mb: 3,
            }}
          >
            Quick Actions
          </Typography>

          <Box sx={{ 
            display: 'flex', 
            gap: 3,
            flexDirection: { xs: 'column', sm: 'row' },
          }}>
            {navItems.map((item, index) => (
              <Box
                key={item.title}
                onClick={() => router.push(item.path)}
                sx={{
                  flex: 1,
                  backgroundColor: item.bgColor,
                  border: `2px solid ${item.borderColor}`,
                  borderRadius: '16px',
                  p: 4,
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
                    borderColor: item.hoverBorder,
                    backgroundColor: item.hoverBg,
                  },
                }}
              >
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: '16px',
                    backgroundColor: item.color === '#FFFFFF' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: item.color,
                  }}
                >
                  {item.icon}
                </Box>
                <Box>
                  <Typography
                    sx={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 20,
                      fontWeight: 600,
                      color: item.color,
                      mb: 0.5,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 14,
                      color: item.color === '#FFFFFF' ? 'rgba(255,255,255,0.7)' : '#737373',
                    }}
                  >
                    {item.subtitle}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          {/* Stats Row */}
          <Box sx={{ 
            display: 'flex', 
            gap: 3,
            mt: 4,
            flexDirection: { xs: 'column', md: 'row' },
          }}>
            <Box
              sx={{
                flex: 1,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5E5',
                borderRadius: '12px',
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  backgroundColor: '#F0F9FF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0EA5E9',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Box>
              <Box>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#737373' }}>
                  Recent Activity
                </Typography>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 600, color: '#171717' }}>
                  Active
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                flex: 1,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5E5',
                borderRadius: '12px',
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  backgroundColor: '#F0FDF4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#22C55E',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Box>
              <Box>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#737373' }}>
                  Account Status
                </Typography>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 600, color: '#171717' }}>
                  Verified
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                flex: 1,
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E5E5',
                borderRadius: '12px',
                p: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#F59E0B',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Box>
              <Box>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#737373' }}>
                  Last Login
                </Typography>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 16, fontWeight: 600, color: '#171717' }}>
                  Just now
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Footer */}
          <Box sx={{ 
            mt: 6,
            pt: 4,
            borderTop: '1px solid #E5E5E5',
            display: 'flex',
            justifyContent: 'center',
          }}>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#A3A3A3' }}>
              Invoice Generator · Streamline your billing
            </Typography>
          </Box>
        </Box>
      </Box>
    </SimpleLayout>
  );
}
