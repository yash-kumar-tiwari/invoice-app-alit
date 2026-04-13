import { z } from 'zod';
import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from '@/constants';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
  rememberMe: z.boolean().optional(),
});

export const signupSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
    .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters`)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  companyName: z.string().min(1, 'Company name is required').max(100),
  address: z.string().min(1, 'Address is required').max(200),
  city: z.string().min(1, 'City is required').max(50),
  zip: z.string().min(1, 'Zip code is required').max(20),
  industry: z.string().max(50).optional().or(z.literal('')),
  currencySymbol: z.string().min(1, 'Currency symbol is required').max(10),
});

export const itemSchema = z.object({
  name: z.string().min(1, 'Please enter item name.').max(50, 'Item name must be 50 characters or less'),
  description: z.string().max(500, 'Description must be 500 characters or less').optional(),
  saleRate: z.coerce.number().min(0, 'Enter a valid rate.'),
  discountPercent: z
    .coerce.number()
    .min(0, 'Discount must be 0-100')
    .max(100, 'Discount must be 0-100')
    .default(0),
});

export const invoiceSchema = z.object({
  customerName: z.string().min(1, 'Customer name is required').max(100),
  customerEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  customerAddress: z.string().max(200).optional(),
  date: z.string().min(1, 'Date is required'),
  dueDate: z.string().optional(),
  items: z.array(z.object({
    itemId: z.union([z.string(), z.number()]).refine(val => val !== '' && val != null, { message: 'Please select an item' }),
    itemName: z.string(),
    quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
    rate: z.coerce.number().min(0),
    discountPercent: z.coerce.number().min(0).max(100),
    amount: z.coerce.number().min(0),
  })).min(1, 'At least one item is required'),
  taxPercent: z.coerce.number().min(0).max(100),
  discountPercent: z.coerce.number().min(0).max(100),
  notes: z.string().max(500).optional(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue']).optional(),
});
