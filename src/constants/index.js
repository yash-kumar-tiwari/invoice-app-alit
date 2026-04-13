export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://alitinvoiceappapi.azurewebsites.net/api';

export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  THEME: 'app_theme',
};

export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  ITEMS: '/items',
  INVOICES: '/invoices',
};

export const INDUSTRIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Retail',
  'Manufacturing',
  'Education',
  'Real Estate',
  'Transportation',
  'Entertainment',
  'Consulting',
  'Other',
];

export const CURRENCY_SYMBOLS = [
  { label: 'USD ($)', value: '$' },
  { label: 'EUR (€)', value: '€' },
  { label: 'GBP (£)', value: '£' },
  { label: 'INR (₹)', value: '₹' },
  { label: 'JPY (¥)', value: '¥' },
  { label: 'CAD (C$)', value: 'C$' },
  { label: 'AUD (A$)', value: 'A$' },
];

export const DATE_FILTERS = [
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'week' },
  { label: 'This Month', value: 'month' },
  { label: 'This Year', value: 'year' },
  { label: 'Custom', value: 'custom' },
];

export const INVOICE_STATUSES = [
  { label: 'Draft', value: 'draft', color: 'default' },
  { label: 'Sent', value: 'sent', color: 'info' },
  { label: 'Paid', value: 'paid', color: 'success' },
  { label: 'Overdue', value: 'overdue', color: 'error' },
];

export const FILE_UPLOAD_CONFIG = {
  MAX_SIZE: 5 * 1024 * 1024,
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
};

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 20;
