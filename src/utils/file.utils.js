import { FILE_UPLOAD_CONFIG } from '@/constants';

export const validateFile = (file) => {
  if (file.size > FILE_UPLOAD_CONFIG.MAX_SIZE) {
    return {
      type: 'size',
      message: `File size must be less than ${FILE_UPLOAD_CONFIG.MAX_SIZE / (1024 * 1024)}MB`,
    };
  }

  if (!FILE_UPLOAD_CONFIG.ALLOWED_TYPES.includes(file.type)) {
    return {
      type: 'type',
      message: 'Only JPEG, PNG, GIF, and WebP files are allowed',
    };
  }

  return null;
};

export const getFileExtension = (filename) => {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2);
};

export const createImagePreview = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const downloadFile = (content, filename, mimeType = 'text/csv') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (data, columns, filename) => {
  const header = columns.join(',');
  const rows = data.map(row => columns.map(col => JSON.stringify(row[col] ?? '')).join(','));
  const csv = [header, ...rows].join('\n');
  downloadFile(csv, `${filename}.csv`, 'text/csv');
};
