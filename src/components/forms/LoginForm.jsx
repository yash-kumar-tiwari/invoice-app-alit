'use client';

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  Typography,
  InputAdornment,
  IconButton,
  Link as MuiLink,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { loginSchema } from '@/utils/validation';
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import { authService } from '@/services';
import Link from 'next/link';

export const LoginForm = ({ onSuccess }) => {
  const router = useRouter();
  const { login } = useAuthStore();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const onSubmit = async (data) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await authService.login(data);
      
      if (response.success && response.data) {
        login(response.data.user, response.data.token, data.rememberMe);
        router.push('/dashboard');
        if (onSuccess) onSuccess();
      } else {
        setError(response.error?.message || 'Login failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#FFFFFF',
      fontSize: 16,
      height: 42,
      '& fieldset': {
        borderColor: '#D4D4D4',
        borderRadius: '6px',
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
    },
  };

  const labelSx = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 14,
    fontWeight: 400,
    color: '#404040',
    mb: 0.5,
    display: 'block',
  };

  const requiredSx = {
    color: '#737373',
    ml: 0.5,
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      {error && (
        <Alert severity="error" sx={{ mb: 2, bgcolor: '#fff', color: '#333' }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 2 }}>
        <Typography sx={labelSx}>
          Email Address
          <Box component="span" sx={requiredSx}>*</Box>
        </Typography>
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="Enter your email"
              type="email"
              size="small"
              error={!!errors.email}
              disabled={isLoading}
              sx={inputSx}
            />
          )}
        />
        {errors.email && (
          <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
            {errors.email.message}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography sx={labelSx}>
          Password
          <Box component="span" sx={requiredSx}>*</Box>
        </Typography>
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="Enter password"
              type={showPassword ? 'text' : 'password'}
              size="small"
              error={!!errors.password}
              disabled={isLoading}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={inputSx}
            />
          )}
        />
        {errors.password && (
          <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
            {errors.password.message}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 3 }}>
        <Controller
          name="rememberMe"
          control={control}
          render={({ field }) => (
            <FormControlLabel
              control={
                <Checkbox
                  {...field}
                  checked={field.value || false}
                  size="small"
                  sx={{
                    color: '#000000',
                    borderRadius: '1px',
                    '&.Mui-checked': {
                      color: '#000000',
                    },
                  }}
                />
              }
              label={
                <Typography
                  sx={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: 14,
                    fontWeight: 400,
                    color: '#404040',
                  }}
                >
                  Remember me
                </Typography>
              }
            />
          )}
        />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          type="submit"
          variant="contained"
          disabled={isLoading}
          sx={{
            minWidth: 89.78,
            height: 40,
            backgroundColor: '#525252',
            borderRadius: '6px',
            fontFamily: 'Inter, sans-serif',
            fontSize: 16,
            fontWeight: 400,
            color: '#FFFFFF',
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#404040',
            },
            '&:disabled': {
              backgroundColor: '#737373',
            },
          }}
        >
          {isLoading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Login'}
        </Button>
      </Box>

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography
          sx={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: '#525252',
          }}
        >
          Create account{' '}
          <MuiLink
            component={Link}
            href="/signup"
            sx={{
              color: '#525252',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontWeight: 400,
              '&:hover': {
                color: '#404040',
              },
            }}
          >
            Sign up
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginForm;
