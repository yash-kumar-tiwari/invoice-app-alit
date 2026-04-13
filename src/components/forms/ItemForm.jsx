'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  Typography,
  TextareaAutosize,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { itemSchema } from '@/utils/validation';
import { itemService } from '@/services';
import { useUIStore } from '@/store';

export const ItemForm = ({ item, onSuccess, onCancel }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { showSnackbar } = useUIStore();
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [nameError, setNameError] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(item?.image || null);
  const nameCheckTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  const isEdit = !!item;

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: item?.name || '',
      description: item?.description || '',
      saleRate: item?.saleRate ?? '',
      discountPercent: item?.discountPercent ?? 0,
    },
  });

  const description = watch('description', '');

  useEffect(() => {
    if (item) {
      reset({
        name: item.name,
        description: item.description || '',
        saleRate: item.saleRate ?? '',
        discountPercent: item.discountPercent ?? 0,
      });
      if (item.image) {
        setImagePreview(item.image);
      }
    }
  }, [item, reset]);

  const checkItemName = async (name) => {
    if (!name || name === item?.name) {
      setNameError(null);
      return;
    }

    try {
      const response = await itemService.checkItemName(name, item?.id);
      if (response.success && response.data && !response.data.available) {
        setNameError('This item name already exists');
      } else {
        setNameError(null);
      }
    } catch {
      setNameError(null);
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setValue('name', value, { shouldValidate: !!errors.name });
    if (nameCheckTimeoutRef.current) {
      clearTimeout(nameCheckTimeoutRef.current);
    }
    nameCheckTimeoutRef.current = setTimeout(() => checkItemName(value), 500);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        showSnackbar('Image must be less than 5MB', 'error');
        return;
      }
      const validTypes = ['image/png', 'image/jpeg'];
      if (!validTypes.includes(file.type)) {
        showSnackbar('Image must be PNG or JPG', 'error');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    if (nameError) {
      setSubmitError('Please fix the item name error');
      return;
    }

    const trimmedName = data.name?.trim();
    const trimmedDescription = data.description?.trim();
    
    if (!trimmedName) {
      setSubmitError('Please enter item name.');
      return;
    }

    setSubmitError(null);
    setIsLoading(true);

    try {
      const formData = {
        name: trimmedName,
        description: trimmedDescription,
        saleRate: parseFloat(data.saleRate) || 0,
        discountPercent: parseFloat(data.discountPercent) || 0,
        image: imageFile,
        imageUrl: imagePreview && !imageFile ? imagePreview : undefined,
      };

      let response;
      if (isEdit && item) {
        response = await itemService.updateItem(item.id, formData, item.updatedOn);
        if (response.success && imageFile) {
          await itemService.updateItemPicture(item.id, imageFile);
        }
      } else {
        response = await itemService.createItem(formData);
        if (response.success && imageFile && response.data?.primaryKeyID) {
          await itemService.updateItemPicture(response.data.primaryKeyID, imageFile);
        }
      }

      if (response.success) {
        showSnackbar(`Item ${isEdit ? 'updated' : 'created'} successfully`, 'success');
        onSuccess();
      } else {
        setSubmitError(response.error?.message || `Failed to ${isEdit ? 'update' : 'create'} item`);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#FFFFFF',
      fontSize: 14,
      fontFamily: 'Inter, sans-serif',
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
      fontSize: 14,
    },
  };

  const labelSx = {
    fontFamily: 'Inter, sans-serif',
    fontSize: 13,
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
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', px: { xs: 1, sm: 2 }, pb: 2 }}>
      {submitError && (
        <Alert severity="error" sx={{ mb: 2, bgcolor: '#fff', color: '#333' }}>
          {submitError}
        </Alert>
      )}

      <Typography sx={{ ...labelSx, mb: 1.5 }}>
        Item Picture
      </Typography>
      <Box sx={{ display: 'flex', gap: { xs: 2, sm: 3 }, mb: 2, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center' } }}>
        <Box
          onClick={() => fileInputRef.current?.click()}
          sx={{
            width: { xs: 80, sm: 96 },
            height: { xs: 80, sm: 96 },
            border: '2px dashed #D4D4D4',
            borderRadius: '8px',
            backgroundColor: '#E5E5E5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            '&:hover': {
              borderColor: '#A3A3A3',
            },
          }}
        >
          {imagePreview ? (
            <Box
              component="img"
              src={imagePreview}
              alt="Preview"
              sx={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px' }}
            />
          ) : (
            <>
              <svg width={isMobile ? 16 : 20} height={isMobile ? 16 : 20} viewBox="0 0 20 20" fill="none" style={{ marginBottom: 4 }}>
                <path d="M10 4V16M4 10H16" stroke="#A3A3A3" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#737373' }}>
                Preview
              </Typography>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
        </Box>

        <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' } }}>
          <Button
            variant="outlined"
            component="label"
            fullWidth={isMobile}
            sx={{
              height: { xs: 32, sm: 36 },
              borderColor: '#000000',
              color: '#000000',
              textTransform: 'none',
              fontFamily: 'Inter, sans-serif',
              fontSize: 12,
              borderRadius: '2px',
              justifyContent: 'flex-start',
              px: 1.5,
              '&:hover': {
                borderColor: '#000000',
                backgroundColor: 'transparent',
              },
            }}
          >
            No file chosen
            <input type="file" hidden accept="image/png, image/jpeg" onChange={handleImageChange} />
          </Button>
          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: '#737373', mt: 0.5 }}>
            PNG or JPG, max 5MB
          </Typography>
        </Box>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography sx={labelSx}>
          Item Name
          <Box component="span" sx={requiredSx}>*</Box>
        </Typography>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              placeholder="Enter item name"
              size="small"
              error={!!errors.name || !!nameError}
              disabled={isLoading}
              onChange={(e) => {
                field.onChange(e);
                handleNameChange(e);
              }}
              sx={inputSx}
            />
          )}
        />
        {(errors.name || nameError) && (
          <Typography sx={{ color: '#d32f2f', fontSize: 11, mt: 0.5 }}>
            {errors.name?.message || nameError}
          </Typography>
        )}
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography sx={labelSx}>
          Description
        </Typography>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <TextareaAutosize
              {...field}
              placeholder="Enter item description"
              minRows={isMobile ? 2 : 4}
              style={{
                width: '100%',
                padding: '10px 12px',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
                border: errors.description ? '1px solid #d32f2f' : '1px solid #D4D4D4',
                borderRadius: '6px',
                outline: 'none',
                resize: 'vertical',
              }}
            />
          )}
        />
        {errors.description && (
          <Typography sx={{ color: '#d32f2f', fontSize: 11, mt: 0.5 }}>
            {errors.description.message}
          </Typography>
        )}
        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373', textAlign: 'right', mt: 0.5 }}>
          {description.length}/500
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: { xs: 1, sm: 3 }, flexDirection: { xs: 'column', sm: 'row' } }}>
        <Box sx={{ flex: 1, mb: { xs: 2, sm: 0 }, position: 'relative' }}>
          <Typography sx={labelSx}>
            Sale Rate
            <Box component="span" sx={requiredSx}>*</Box>
          </Typography>
          <Controller
            name="saleRate"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                placeholder="0.00"
                type="number"
                size="small"
                error={!!errors.saleRate}
                disabled={isLoading}
                inputProps={{ min: 0, step: 0.01 }}
                sx={inputSx}
              />
            )}
          />
          {errors.saleRate && (
            <Typography sx={{ color: '#d32f2f', fontSize: 11, position: 'absolute', bottom: -18, left: 0 }}>
              {errors.saleRate.message}
            </Typography>
          )}
        </Box>

        <Box sx={{ flex: 1, mb: 2, position: 'relative' }}>
          <Typography sx={labelSx}>
            Discount %
          </Typography>
          <Controller
            name="discountPercent"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                placeholder="0"
                type="number"
                size="small"
                error={!!errors.discountPercent}
                disabled={isLoading}
                inputProps={{ min: 0, max: 100, step: 0.01 }}
                slotProps={{
                  input: {
                    endAdornment: (
                      <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#737373', mr: 1 }}>
                        %
                      </Typography>
                    ),
                  },
                }}
                sx={{
                  ...inputSx,
                  '& .MuiOutlinedInput-input': {
                    textAlign: 'right',
                  },
                }}
              />
            )}
          />
          {errors.discountPercent && (
            <Typography sx={{ color: '#d32f2f', fontSize: 11, position: 'absolute', bottom: -18, left: 0 }}>
              {errors.discountPercent.message}
            </Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: { xs: 2, sm: 4 }, pt: 2, borderTop: '1px solid #E5E5E5', flexDirection: { xs: 'row', sm: 'row' } }}>
        <Button
          variant="text"
          onClick={onCancel}
          disabled={isLoading}
          sx={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            fontWeight: 400,
            color: '#525252',
            textTransform: 'none',
            minWidth: 'auto',
            px: { xs: 2, sm: 2 },
            '&:hover': {
              backgroundColor: 'transparent',
              color: '#404040',
            },
          }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={isLoading}
          sx={{
            minWidth: { xs: 70, sm: 80 },
            height: { xs: 32, sm: 36 },
            backgroundColor: '#525252',
            borderRadius: '6px',
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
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
          {isLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Save'}
        </Button>
      </Box>
    </Box>
  );
};

export default ItemForm;
