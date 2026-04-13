'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { TextField, InputAdornment, IconButton, CircularProgress, Box } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';

export const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search...',
  debounceMs = 300,
  loading = false,
  fullWidth = true,
  size = 'small',
}) => {
  const [localValue, setLocalValue] = useState(value);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localValue, debounceMs, onChange, value]);

  return (
    <TextField
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      placeholder={placeholder}
      size={size}
      fullWidth={fullWidth}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#A3A3A3',
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M7 12C9.76142 12 12 9.76142 12 7C12 4.23858 9.76142 2 7 2C4.23858 2 2 4.23858 2 7C2 9.76142 4.23858 12 7 12Z"
                    stroke="#A3A3A3"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 14L10.65 10.65"
                    stroke="#A3A3A3"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Box>
            </InputAdornment>
          ),
        },
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          fontSize: 16,
          '& fieldset': {
            borderColor: '#D4D4D4',
          },
          '&:hover fieldset': {
            borderColor: '#D4D4D4',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#D4D4D4',
          },
        },
        '& .MuiInputBase-input::placeholder': {
          color: '#ADAEBC',
          fontSize: 16,
          opacity: 1,
        },
      }}
    />
  );
};

export default SearchInput;
