'use client';

import React from 'react';
import { Box, CircularProgress, Skeleton, Card, CardContent, CardActions } from '@mui/material';

export const LoadingSpinner = ({
  size = 40,
  color = 'primary',
  fullScreen = false,
  message,
}) => {
  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      }}
    >
      <CircularProgress size={size} color={color} />
      {message && (
        <Box sx={{ color: 'text.secondary' }}>{message}</Box>
      )}
    </Box>
  );

  if (fullScreen) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'background.default',
          zIndex: 9999,
        }}
      >
        {content}
      </Box>
    );
  }

  return <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>{content}</Box>;
};

export const CardSkeleton = ({ count = 1 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} sx={{ mb: 2 }}>
          <CardContent>
            <Skeleton variant="text" width="40%" height={24} />
            <Skeleton variant="text" width="60%" height={40} sx={{ my: 1 }} />
            <Skeleton variant="text" width="30%" height={20} />
          </CardContent>
          <CardActions>
            <Skeleton variant="rectangular" width={80} height={36} sx={{ borderRadius: 1 }} />
            <Skeleton variant="rectangular" width={80} height={36} sx={{ borderRadius: 1, ml: 1 }} />
          </CardActions>
        </Card>
      ))}
    </>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 5 }) => {
  return (
    <Box>
      <Skeleton variant="rectangular" height={56} sx={{ mb: 1 }} />
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <Skeleton
          key={rowIndex}
          variant="rectangular"
          height={52}
          sx={{ mb: 0.5, borderRadius: 1 }}
        />
      ))}
    </Box>
  );
};

export const ChartSkeleton = ({ height = 300 }) => {
  return <Skeleton variant="rectangular" height={height} sx={{ borderRadius: 2 }} />;
};

export default LoadingSpinner;
