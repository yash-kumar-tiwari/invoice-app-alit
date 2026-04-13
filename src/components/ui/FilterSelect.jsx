'use client';

import React from 'react';
import { FormControl, InputLabel, Select, MenuItem, Box, Chip } from '@mui/material';
import { FilterList as FilterIcon } from '@mui/icons-material';

export const FilterSelect = ({
  label,
  value,
  options,
  onChange,
  size = 'small',
  showAllOption = true,
  allLabel = 'All',
}) => {
  return (
    <FormControl size={size} sx={{ minWidth: 150 }}>
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        onChange={(e) => onChange(e.target.value)}
      >
        {showAllOption && (
          <MenuItem value="">
            <em>{allLabel}</em>
          </MenuItem>
        )}
        {options.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export const FilterChips = ({ options, value, onChange }) => {
  return (
    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
      {options.map((option) => (
        <Chip
          key={option.value}
          label={option.label}
          onClick={() => onChange(option.value)}
          color={value === option.value ? 'primary' : 'default'}
          variant={value === option.value ? 'filled' : 'outlined'}
          icon={<FilterIcon />}
        />
      ))}
    </Box>
  );
};

export default FilterSelect;
