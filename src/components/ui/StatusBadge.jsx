'use client';

import React from 'react';
import { Chip } from '@mui/material';

const defaultStatuses = [
  { label: 'Draft', value: 'draft', bgcolor: '#e0e0e0', color: '#666666' },
  { label: 'Sent', value: 'sent', bgcolor: '#e0e0e0', color: '#333333' },
  { label: 'Paid', value: 'paid', bgcolor: '#000000', color: '#ffffff' },
  { label: 'Overdue', value: 'overdue', bgcolor: '#b71c1c', color: '#ffffff' },
];

export const StatusBadge = ({ status, statuses = defaultStatuses }) => {
  const statusConfig = statuses.find((s) => s.value === status) || {
    label: status,
    value: status,
    bgcolor: '#e0e0e0',
    color: '#666666',
  };

  return (
    <Chip
      label={statusConfig.label}
      size="small"
      sx={{
        backgroundColor: statusConfig.bgcolor,
        color: statusConfig.color,
        fontWeight: 500,
        fontSize: '0.75rem',
        '& .MuiChip-label': {
          px: 1.5,
        },
      }}
    />
  );
};

export default StatusBadge;
