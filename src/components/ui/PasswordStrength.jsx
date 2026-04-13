'use client';

import React, { useMemo } from 'react';
import { Box, LinearProgress, Typography } from '@mui/material';

const strengthLevels = [
  { label: 'Very Weak', color: '#525252', threshold: 1 },
  { label: 'Weak', color: '#737373', threshold: 2 },
  { label: 'Fair', color: '#A3A3A3', threshold: 3 },
  { label: 'Strong', color: '#525252', threshold: 4 },
  { label: 'Very Strong', color: '#171717', threshold: 5 },
];

export const PasswordStrength = ({ password }) => {
  const strength = useMemo(() => {
    if (!password) return { level: 0, label: '', color: '', percent: 0 };

    let score = 0;

    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const level = Math.min(score, 5);
    const strengthData = strengthLevels[level - 1] || strengthLevels[0];

    return {
      level,
      label: strengthData.label,
      color: strengthData.color,
      percent: (level / 5) * 100,
    };
  }, [password]);

  if (!password) return null;

  return (
    <Box sx={{ mt: 1 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">
          Password strength
        </Typography>
        <Typography variant="caption" sx={{ color: strength.color, fontWeight: 500 }}>
          {strength.label}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={strength.percent}
        sx={{
          height: 4,
          borderRadius: 2,
          backgroundColor: 'grey.300',
          '& .MuiLinearProgress-bar': {
            backgroundColor: strength.color,
          },
        }}
      />
    </Box>
  );
};

export default PasswordStrength;
