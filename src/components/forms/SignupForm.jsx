'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  Typography,
  InputAdornment,
  IconButton,
  Link as MuiLink,
  TextareaAutosize,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { PasswordStrength } from '@/components/ui';
import { authService } from '@/services';
import { useAuthStore } from '@/store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signupSchema } from '@/utils';

export const SignupForm = ({ onSuccess }) => {
  const router = useRouter();
  const { login } = useAuthStore();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedLogo, setSelectedLogo] = useState(null);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      companyName: '',
      address: '',
      city: '',
      zip: '',
      industry: '',
      currencySymbol: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    setError(null);
    setIsLoading(true);

    try {
      const response = await authService.signup({
        ...data,
        logo: selectedLogo,
      });

      if (response.success && response.data) {
        login(response.data.user, response.data.token, true);
        router.push('/dashboard');
        if (onSuccess) onSuccess();
      } else {
        setError(response.error?.message || 'Signup failed');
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
    '& .MuiInputLabel-root': {
      fontSize: 14,
      color: '#404040',
    },
  };

  const labelSx = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 14,
    fontWeight: 400,
    color: '#404040',
    mb: 0.5,
  };

  const requiredSx = {
    color: '#737373',
    ml: 0.5,
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)}>
      {error && (
        <Alert severity="error" sx={{ mb: 3, bgcolor: '#fff', color: '#333' }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          gap: 4,
          flexDirection: { xs: 'column', md: 'row' },
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 18,
              fontWeight: 400,
              color: '#171717',
              pb: 2,
              borderBottom: '1px solid #E5E5E5',
              mb: 3,
            }}
          >
            User Information
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              First Name
              <Box component="span" sx={requiredSx}>*</Box>
            </Typography>
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter first name"
                  size="small"
                  error={!!errors.firstName}
                  disabled={isLoading}
                  sx={inputSx}
                />
              )}
            />
            {errors.firstName && (
              <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
                {errors.firstName.message}
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Last Name
              <Box component="span" sx={requiredSx}>*</Box>
            </Typography>
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter last name"
                  size="small"
                  error={!!errors.lastName}
                  disabled={isLoading}
                  sx={inputSx}
                />
              )}
            />
            {errors.lastName && (
              <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
                {errors.lastName.message}
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Email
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
                <Box>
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
                  <PasswordStrength password={password} />
                </Box>
              )}
            />
            {errors.password && (
              <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
                {errors.password.message}
              </Typography>
            )}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 18,
              fontWeight: 400,
              color: '#171717',
              pb: 2,
              borderBottom: '1px solid #E5E5E5',
              mb: 3,
            }}
          >
            Company Information
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Company Name
              <Box component="span" sx={requiredSx}>*</Box>
            </Typography>
            <Controller
              name="companyName"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Enter company name"
                  size="small"
                  error={!!errors.companyName}
                  disabled={isLoading}
                  sx={inputSx}
                />
              )}
            />
            {errors.companyName && (
              <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
                {errors.companyName.message}
              </Typography>
            )}
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Company Logo
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  border: '2px dashed #D4D4D4',
                  borderRadius: '6px',
                  backgroundColor: '#E5E5E5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {logoPreview ? (
                  <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M8 3V13M3 8H13"
                      stroke="#A3A3A3"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </Box>
              <Box sx={{ flex: 1 }}>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  sx={{
                    height: 48,
                    borderColor: '#D4D4D4',
                    color: '#000000',
                    textTransform: 'none',
                    fontSize: 12,
                    borderRadius: '6px',
                    '&:hover': {
                      borderColor: '#000000',
                      backgroundColor: 'transparent',
                    },
                  }}
                >
                  {selectedLogo ? selectedLogo.name : 'Choose File'}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedLogo(file);
                        setLogoPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </Button>
                <Typography sx={{ fontSize: 12, color: '#737373', mt: 0.5 }}>
                  Max 2-5 MB
                </Typography>
              </Box>
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Address
              <Box component="span" sx={requiredSx}>*</Box>
            </Typography>
            <Controller
              name="address"
              control={control}
              render={({ field }) => (
                <TextareaAutosize
                  {...field}
                  placeholder="Enter company address"
                  minRows={3}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '16px',
                    fontFamily: 'Inter, sans-serif',
                    border: errors.address ? '1px solid #d32f2f' : '1px solid #D4D4D4',
                    borderRadius: '6px',
                    outline: 'none',
                    resize: 'vertical',
                  }}
                />
              )}
            />
            {errors.address && (
              <Typography sx={{ color: '#d32f2f', fontSize: 12, mt: 0.5 }}>
                {errors.address.message}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelSx}>
                City
                <Box component="span" sx={requiredSx}>*</Box>
              </Typography>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="Enter city"
                    size="small"
                    disabled={isLoading}
                    sx={inputSx}
                  />
                )}
              />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={labelSx}>
                Zip Code
                <Box component="span" sx={requiredSx}>*</Box>
              </Typography>
              <Controller
                name="zip"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    placeholder="6 digit zip code"
                    size="small"
                    disabled={isLoading}
                    sx={inputSx}
                  />
                )}
              />
            </Box>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Industry
            </Typography>
            <Controller
              name="industry"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="Industry type"
                  size="small"
                  disabled={isLoading}
                  sx={inputSx}
                />
              )}
            />
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography sx={labelSx}>
              Currency Symbol
              <Box component="span" sx={requiredSx}>*</Box>
            </Typography>
            <Controller
              name="currencySymbol"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  placeholder="$, ₹, €, AED"
                  size="small"
                  disabled={isLoading}
                  sx={inputSx}
                />
              )}
            />
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, gap: 2 }}>
        <Button
          type="submit"
          variant="contained"
          disabled={isLoading}
          sx={{
            minWidth: 123.61,
            height: 48,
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
          {isLoading ? <CircularProgress size={24} sx={{ color: '#fff' }} /> : 'Sign Up'}
        </Button>
      </Box>

      <Box sx={{ mt: 3, textAlign: 'center' }}>
        <Typography
          sx={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 400,
            color: '#525252',
          }}
        >
          Already have an account?{' '}
          <MuiLink
            component={Link}
            href="/login"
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
            Login
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
};

export default SignupForm;
