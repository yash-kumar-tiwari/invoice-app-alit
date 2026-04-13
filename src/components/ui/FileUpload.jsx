'use client';

import React, { useCallback, useState } from 'react';
import { Box, Typography, Avatar, IconButton, CircularProgress, Alert } from '@mui/material';
import { CloudUpload as UploadIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { validateFile, createImagePreview } from '@/utils/file.utils';

export const FileUpload = ({
  value,
  onChange,
  accept = 'image/*',
  maxSize = 5 * 1024 * 1024,
  error,
  loading = false,
}) => {
  const [preview, setPreview] = useState(value || null);
  const [uploadError, setUploadError] = useState(null);

  const onDrop = useCallback(
    async (acceptedFiles) => {
      setUploadError(null);
      
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        const validationError = validateFile(file);
        
        if (validationError) {
          setUploadError(validationError.message);
          return;
        }

        try {
          const previewUrl = await createImagePreview(file);
          setPreview(previewUrl);
          onChange(file, previewUrl);
        } catch {
          setUploadError('Failed to process file');
        }
      }
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    maxSize,
    disabled: loading,
  });

  const handleRemove = useCallback(() => {
    setPreview(null);
    onChange(null);
  }, [onChange]);

  return (
    <Box>
      {preview ? (
        <Box sx={{ position: 'relative', display: 'inline-block' }}>
          <Avatar
            src={preview}
            variant="rounded"
            sx={{ width: 120, height: 120, borderRadius: 2 }}
          />
          <IconButton
            size="small"
            onClick={handleRemove}
            sx={{
              position: 'absolute',
              top: -8,
              right: -8,
              backgroundColor: 'background.paper',
              boxShadow: 1,
              '&:hover': {
                backgroundColor: 'error.light',
                color: 'white',
              },
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        <Box
          {...getRootProps()}
          sx={{
            border: 2,
            borderStyle: 'dashed',
            borderColor: isDragActive ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 3,
            textAlign: 'center',
            cursor: loading ? 'not-allowed' : 'pointer',
            backgroundColor: isDragActive ? 'action.hover' : 'transparent',
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'action.hover',
            },
          }}
        >
          <input {...getInputProps()} />
          {loading ? (
            <CircularProgress size={24} />
          ) : (
            <>
              <UploadIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                {isDragActive ? 'Drop the file here' : `Drag & drop or click to upload`}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Max size: {(maxSize / (1024 * 1024)).toFixed(1)}MB
              </Typography>
            </>
          )}
        </Box>
      )}
      
      {(error || uploadError) && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error || uploadError}
        </Alert>
      )}
    </Box>
  );
};

export default FileUpload;
