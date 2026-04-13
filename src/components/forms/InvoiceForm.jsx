'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  TextField,
  Button,
  Box,
  Alert,
  CircularProgress,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  MenuItem,
  Select,
  FormControl,
  TextareaAutosize,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { invoiceSchema } from '@/utils/validation';
import { invoiceService, itemService } from '@/services';
import { useUIStore, useAuthStore } from '@/store';
import { calculateItemAmount, formatCurrency, generateInvoiceNumber } from '@/utils/format.utils';
import { useQuery } from '@tanstack/react-query';

export const InvoiceForm = ({ invoice: initialInvoice, onSuccess, onCancel }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { showSnackbar } = useUIStore();
  const { user } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [calcKey, setCalcKey] = useState(0);

  const isEdit = !!initialInvoice;

  const { data: itemsData = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['items', 'all'],
    queryFn: async () => {
      const response = await itemService.getItems({});
      return response.data || [];
    },
  });

  const { data: invoicesList = [] } = useQuery({
    queryKey: ['invoices', 'all'],
    queryFn: async () => {
      const response = await invoiceService.getInvoices({});
      return response.data || [];
    },
    enabled: !isEdit,
  });

  const nextInvoiceNo = useMemo(() => {
    if (isEdit) return null;
    if (invoicesList.length === 0) return 1;
    const maxNo = Math.max(...invoicesList.map(inv => parseInt(inv.invoiceNumber) || 0));
    return maxNo + 1;
  }, [invoicesList, isEdit]);

  const { data: fullInvoice, isLoading: invoiceLoading } = useQuery({
    queryKey: ['invoice', initialInvoice?.id],
    queryFn: async () => {
      const response = await invoiceService.getInvoice(initialInvoice.id);
      return response.data;
    },
    enabled: !!initialInvoice?.id,
  });

  const invoice = initialInvoice?.lines?.length > 0 ? initialInvoice : fullInvoice;
  const invoiceNumber = isEdit 
    ? invoice?.invoiceNumber 
    : nextInvoiceNo || '';

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceNo: invoice?.invoiceNumber || '',
      customerName: invoice?.customerName || '',
      customerEmail: invoice?.customerEmail || '',
      customerAddress: invoice?.address || '',
      city: invoice?.city || '',
      date: invoice?.date ? invoice.date.split('T')[0] : new Date().toISOString().split('T')[0],
      dueDate: invoice?.dueDate || '',
      notes: invoice?.notes || '',
      taxPercent: invoice?.taxPercent ?? invoice?.taxPercentage ?? 0,
      taxAmount: invoice?.taxAmount ?? 0,
      discountPercent: invoice?.discountPercent ?? 0,
      items: (invoice?.lines || invoice?.items || []).length > 0 
        ? (invoice?.lines || invoice?.items || []).map(item => ({
            itemId: item.itemId || item.itemID || '',
            itemName: item.description || item.itemName || '',
            quantity: item.quantity || 1,
            rate: item.rate || '',
            discountPercent: item.discountPercent || 0,
            amount: (item.rate || 0) * (item.quantity || 1) * (1 - (item.discountPercent || 0) / 100),
          }))
        : [{ itemId: '', itemName: '', quantity: 1, rate: '', discountPercent: 0, amount: 0 }],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  });

  const watchedItems = watch('items');
  const watchedTaxPercent = watch('taxPercent');

  const subTotal = useMemo(() => {
    return watchedItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }, [watchedItems, calcKey]);

  const taxAmount = useMemo(() => {
    return (subTotal * (parseFloat(watchedTaxPercent) || 0)) / 100;
  }, [subTotal, watchedTaxPercent, calcKey]);

  const totalAmount = subTotal + taxAmount;

  useEffect(() => {
    setValue('taxAmount', taxAmount);
  }, [taxAmount, setValue]);

  useEffect(() => {
    if (invoice) {
      reset({
        invoiceNo: invoice.invoiceNumber || '',
        customerName: invoice.customerName || '',
        customerEmail: invoice.customerEmail || '',
        customerAddress: invoice.address || '',
        city: invoice.city || '',
        date: invoice.date ? invoice.date.split('T')[0] : new Date().toISOString().split('T')[0],
        dueDate: invoice.dueDate || '',
        notes: invoice.notes || '',
        taxPercent: invoice.taxPercent ?? invoice.taxPercentage ?? 0,
        taxAmount: invoice.taxAmount ?? 0,
        discountPercent: invoice.discountPercent ?? 0,
        items: (invoice.lines || invoice.items || []).length > 0 
          ? (invoice.lines || invoice.items || []).map(item => ({
              itemId: item.itemId || item.itemID || '',
              itemName: item.description || item.itemName || '',
              quantity: item.quantity || 1,
              rate: item.rate || '',
              discountPercent: item.discountPercent || 0,
              amount: (item.rate || 0) * (item.quantity || 1) * (1 - (item.discountPercent || 0) / 100),
            }))
          : [{ itemId: '', itemName: '', quantity: 1, rate: '', discountPercent: 0, amount: 0 }],
      });
    }
  }, [invoice, reset]);

  const handleItemSelect = (index, item) => {
    if (item) {
      const qty = parseFloat(getValues(`items.${index}.quantity`)) || 1;
      const rate = item.saleRate || 0;
      const discount = item.discountPercent || 0;
      const amount = calculateItemAmount(rate, qty, discount);
      
      setValue(`items.${index}.itemId`, item.id);
      setValue(`items.${index}.itemName`, item.name);
      setValue(`items.${index}.rate`, rate);
      setValue(`items.${index}.discountPercent`, discount);
      setValue(`items.${index}.amount`, amount);
      setCalcKey(k => k + 1);
    }
  };

  const updateItemAmount = (index) => {
    const qty = parseFloat(getValues(`items.${index}.quantity`)) || 1;
    const rate = parseFloat(getValues(`items.${index}.rate`)) || 0;
    const discount = parseFloat(getValues(`items.${index}.discountPercent`)) || 0;
    const amount = calculateItemAmount(rate, qty, discount);
    setValue(`items.${index}.amount`, amount);
    setCalcKey(k => k + 1);
  };

  const handleCopyRow = (index) => {
    const currentItem = getValues(`items.${index}`);
    append({
      itemId: '',
      itemName: '',
      quantity: currentItem.quantity,
      rate: currentItem.rate,
      discountPercent: currentItem.discountPercent,
      amount: 0,
    });
  };

  const onSubmit = async (data) => {
    setSubmitError(null);
    setIsLoading(true);

    try {
      const formData = {
        ...data,
        invoiceNo: isEdit 
          ? invoice?.invoiceNumber 
          : nextInvoiceNo,
        invoiceNumber: invoice?.invoiceNumber || '',
        updatedOn: invoice?.updatedOn || null,
        items: data.items.map(item => ({
          ...item,
          quantity: parseFloat(item.quantity) || 1,
          rate: parseFloat(item.rate) || 0,
          amount: parseFloat(item.amount) || 0,
        })),
      };

      let response;
      if (isEdit && invoice) {
        response = await invoiceService.updateInvoice(invoice.id, invoice.invoiceNumber, formData);
      } else {
        response = await invoiceService.createInvoice(formData);
      }

      if (response.success) {
        showSnackbar(`Invoice ${isEdit ? 'updated' : 'created'} successfully`, 'success');
        onSuccess();
      } else {
        setSubmitError(response.error?.message || `Failed to ${isEdit ? 'update' : 'create'} invoice`);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const onInvalid = (errors) => {
    setSubmitError(Object.values(errors).map(e => e?.message || 'Validation error').join(', '));
  };

  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: '#FFFFFF',
      fontSize: 16,
      fontFamily: 'Inter, sans-serif',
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
    '& .MuiOutlinedInput-input': {
      padding: '10px 12px',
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
    <Box component="form" onSubmit={handleSubmit(onSubmit, onInvalid)} sx={{ width: '100%', p: { xs: 1, sm: 3 } }}>
      {submitError && (
        <Alert severity="error" sx={{ mb: 2, bgcolor: '#fff', color: '#333' }}>
          {submitError}
        </Alert>
      )}
      {errors.items && typeof errors.items === 'string' && (
        <Alert severity="error" sx={{ mb: 2, bgcolor: '#fff', color: '#333' }}>
          {errors.items.message}
        </Alert>
      )}

      <Box sx={{ backgroundColor: '#FAFAFA', minHeight: '100vh', mx: { xs: -1, sm: -3 }, mt: { xs: -1, sm: -3 }, px: { xs: 1, sm: 3 }, py: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2, mb: 3, pb: 2, borderBottom: '1px solid #E5E5E5' }}>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: { xs: 18, sm: 24 },
              fontWeight: 400,
              color: '#171717',
            }}
          >
            {isEdit ? 'Edit Invoice' : 'New Invoice'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button
              onClick={onCancel}
              disabled={isLoading}
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 400,
                color: '#525252',
                textTransform: 'none',
                px: 2,
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isLoading}
              sx={{
                height: { xs: 32, sm: 36 },
                minWidth: { xs: 70, sm: 80 },
                backgroundColor: '#171717',
                borderRadius: '6px',
                fontFamily: 'Inter, sans-serif',
                fontSize: 13,
                fontWeight: 400,
                color: '#FFFFFF',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#171717',
                },
              }}
            >
              {isLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : 'Save'}
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: { xs: 0, sm: 3 }, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5E5', borderRadius: '8px', p: { xs: 2, sm: 3 }, mb: 3 }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 16, fontWeight: 400, color: '#171717', mb: 2 }}>
                Invoice Details
              </Typography>

              <Box sx={{ display: 'flex', gap: { xs: 1, sm: 3 }, mb: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    Invoice No
                  </Typography>
                  <Controller
                    name="invoiceNo"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        size="small"
                        sx={inputSx}
                        placeholder="Auto-generated"
                        disabled={!isEdit}
                        value={field.value || invoiceNumber || ''}
                        onChange={(e) => {
                          if (isEdit) {
                            field.onChange(e);
                          }
                        }}
                      />
                    )}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    Invoice Date
                    <Box component="span" sx={requiredSx}>*</Box>
                  </Typography>
                  <Controller
                    name="date"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type="date"
                        size="small"
                        sx={inputSx}
                      />
                    )}
                  />
                </Box>
              </Box>

              <Box sx={{ display: 'flex', gap: { xs: 1, sm: 3 }, mb: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    Customer Name
                    <Box component="span" sx={requiredSx}>*</Box>
                  </Typography>
                  <Controller
                    name="customerName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        placeholder="Enter customer name"
                        size="small"
                        error={!!errors.customerName}
                        disabled={isLoading}
                        sx={inputSx}
                      />
                    )}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    City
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
              </Box>

              <Box sx={{ display: 'flex', gap: { xs: 1, sm: 3 }, mb: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    Address
                  </Typography>
                  <Controller
                    name="customerAddress"
                    control={control}
                    render={({ field }) => (
                      <TextareaAutosize
                        {...field}
                        placeholder="Enter address"
                        minRows={isMobile ? 2 : 3}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          fontFamily: 'Inter, sans-serif',
                          border: '1px solid #D4D4D4',
                          borderRadius: '6px',
                          outline: 'none',
                          resize: 'vertical',
                        }}
                      />
                    )}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={labelSx}>
                    Notes
                  </Typography>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextareaAutosize
                        {...field}
                        placeholder="Additional notes"
                        minRows={isMobile ? 2 : 3}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          fontSize: '14px',
                          fontFamily: 'Inter, sans-serif',
                          border: '1px solid #D4D4D4',
                          borderRadius: '6px',
                          outline: 'none',
                          resize: 'vertical',
                        }}
                      />
                    )}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>

        <Box sx={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5E5', borderRadius: '8px', p: 3, mb: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 400, color: '#171717' }}>
              Line Items
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => append({ itemId: '', itemName: '', quantity: 1, rate: '', discountPercent: 0, amount: 0 })}
                disabled={isLoading}
                startIcon={
                  <svg width="10.5" height="12" viewBox="0 0 10.5 12" fill="none">
                    <path d="M5.25 1V11M1 6H10.5" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                }
                sx={{
                  height: 38,
                  borderColor: '#D4D4D4',
                  color: '#000000',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  borderRadius: '6px',
                  '&:hover': {
                    borderColor: '#D4D4D4',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Add Row
              </Button>
              <Button
                variant="outlined"
                onClick={() => handleCopyRow(fields.length - 1)}
                disabled={isLoading || fields.length === 0}
                startIcon={
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <rect x="4" y="4" width="8" height="8" rx="1" stroke="#000" strokeWidth="1.5" />
                    <path d="M2 8V2H8" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
                sx={{
                  height: 38,
                  borderColor: '#D4D4D4',
                  color: '#000000',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  borderRadius: '6px',
                  '&:hover': {
                    borderColor: '#D4D4D4',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Copy
              </Button>
              <Button
                variant="outlined"
                onClick={() => fields.length > 1 && remove(fields.length - 1)}
                disabled={isLoading || fields.length <= 1}
                startIcon={
                  <svg width="10.5" height="12" viewBox="0 0 10.5 12" fill="none">
                    <path d="M1.5 6H9" stroke="#525252" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                }
                sx={{
                  height: 38,
                  borderColor: '#D4D4D4',
                  color: '#525252',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  borderRadius: '6px',
                  '&:hover': {
                    borderColor: '#D4D4D4',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Delete
              </Button>
            </Box>
          </Box>

          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: '#FAFAFA', borderBottom: '1px solid #E5E5E5' }}>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, width: 60 }}>
                  S.No
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, width: 200 }}>
                  Item *
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1 }}>
                  Description
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, textAlign: 'right', width: 100 }}>
                  Qty *
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, textAlign: 'right', width: 130 }}>
                  Rate *
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, textAlign: 'right', width: 100 }}>
                  Disc %
                </TableCell>
                <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 700, color: '#404040', py: 1.5, px: 1, textAlign: 'right', width: 130 }}>
                  Amount
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fields.map((fieldItem, index) => (
                <TableRow key={fieldItem.id} sx={{ borderBottom: '1px solid #F5F5F5' }}>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#171717' }}>
                      {index + 1}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <FormControl fullWidth size="small">
                      <Controller
                        name={`items.${index}.itemId`}
                        control={control}
                        render={({ field }) => (
                          <Select
                            {...field}
                            value={watchedItems[index]?.itemId || ''}
                            onChange={(e) => {
                              const selectedItem = itemsData.find(i => i.id === e.target.value);
                              field.onChange(e);
                              handleItemSelect(index, selectedItem);
                            }}
                            displayEmpty
                            sx={{
                              fontFamily: 'Inter, sans-serif',
                              fontSize: 14,
                              height: 32,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#D4D4D4',
                              },
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#D4D4D4',
                              },
                            }}
                          >
                            <MenuItem value="" disabled>
                              <Typography sx={{ color: '#000000', fontFamily: 'Inter, sans-serif', fontSize: 14 }}>
                                Select item...
                              </Typography>
                            </MenuItem>
                            {itemsData.map((item) => (
                              <MenuItem key={item.id} value={item.id} sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14 }}>
                                {item.name}
                              </MenuItem>
                            ))}
                          </Select>
                        )}
                      />
                    </FormControl>
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <TextField
                      size="small"
                      placeholder="Description"
                      value={watchedItems[index]?.itemName || ''}
                      onChange={(e) => setValue(`items.${index}.itemName`, e.target.value)}
                      disabled={isLoading}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontSize: 14,
                          height: 32,
                          '& fieldset': { borderColor: '#D4D4D4' },
                        },
                        '& .MuiInputBase-input::placeholder': {
                          color: '#ADAEBC',
                          fontSize: 14,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <TextField
                      type="number"
                      size="small"
                      value={watchedItems[index]?.quantity || 1}
                      onChange={(e) => {
                        setValue(`items.${index}.quantity`, parseFloat(e.target.value) || 1);
                        updateItemAmount(index);
                      }}
                      disabled={isLoading}
                      inputProps={{ min: 1, style: { textAlign: 'right' } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontSize: 14,
                          height: 32,
                          '& fieldset': { borderColor: '#D4D4D4' },
                        },
                        '& .MuiInputBase-input::placeholder': {
                          color: '#ADAEBC',
                          fontSize: 14,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <TextField
                      type="number"
                      size="small"
                      value={watchedItems[index]?.rate || ''}
                      onChange={(e) => {
                        setValue(`items.${index}.rate`, e.target.value);
                        updateItemAmount(index);
                      }}
                      disabled={isLoading}
                      inputProps={{ min: 0, style: { textAlign: 'right' } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontSize: 14,
                          height: 32,
                          '& fieldset': { borderColor: '#D4D4D4' },
                        },
                        '& .MuiInputBase-input::placeholder': {
                          color: '#ADAEBC',
                          fontSize: 14,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1 }}>
                    <TextField
                      type="number"
                      size="small"
                      value={watchedItems[index]?.discountPercent || 0}
                      onChange={(e) => {
                        setValue(`items.${index}.discountPercent`, parseFloat(e.target.value) || 0);
                        updateItemAmount(index);
                      }}
                      disabled={isLoading}
                      inputProps={{ min: 0, max: 100, style: { textAlign: 'right' } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontSize: 14,
                          height: 32,
                          '& fieldset': { borderColor: '#D4D4D4' },
                        },
                        '& .MuiInputBase-input::placeholder': {
                          color: '#ADAEBC',
                          fontSize: 14,
                        },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ py: 1, px: 1, textAlign: 'right' }}>
                    <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#171717' }}>
                      {formatCurrency(watchedItems[index]?.amount || 0, user?.currencySymbol)}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableRow sx={{ backgroundColor: '#FAFAFA' }}>
              <TableCell colSpan={6} sx={{ py: 2, px: 1, textAlign: 'right', borderBottom: 'none' }}>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#404040' }}>
                  Subtotal:
                </Typography>
              </TableCell>
              <TableCell sx={{ py: 2, px: 1, textAlign: 'right', borderBottom: 'none' }}>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#171717' }}>
                  {formatCurrency(subTotal, user?.currencySymbol)}
                </Typography>
              </TableCell>
            </TableRow>
          </Table>
        </Box>

        <Box sx={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5E5', borderRadius: '8px', p: 3 }}>
          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 400, color: '#171717', mb: 3 }}>
            Invoice Totals
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Box sx={{ width: 400 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#737373' }}>
                  Sub Total
                </Typography>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252', textAlign: 'right' }}>
                  {formatCurrency(subTotal, user?.currencySymbol)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#404040', width: 100 }}>
                  Tax
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
                  <Box sx={{ position: 'relative', flex: 1 }}>
                    <TextField
                      type="number"
                      size="small"
                      placeholder="0"
                      value={watchedTaxPercent || ''}
                      onChange={(e) => setValue('taxPercent', parseFloat(e.target.value) || 0)}
                      disabled={isLoading}
                      fullWidth
                      inputProps={{ min: 0, max: 100, style: { textAlign: 'right', paddingRight: 24 } }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          fontSize: 14,
                          height: 38,
                          '& fieldset': { borderColor: '#D4D4D4' },
                        },
                      }}
                    />
                    <Typography sx={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 14,
                      color: '#737373',
                      pointerEvents: 'none',
                    }}>
                      %
                    </Typography>
                  </Box>
                  <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#737373', display: 'flex', alignItems: 'center' }}>
                    {user?.currencySymbol || '$'}
                  </Typography>
                  <TextField
                    type="number"
                    size="small"
                    placeholder="0.00"
                    value={taxAmount > 0 ? taxAmount.toFixed(2) : ''}
                    disabled
                    sx={{
                      flex: 1,
                      '& .MuiOutlinedInput-root': {
                        fontSize: 14,
                        height: 38,
                        '& fieldset': { borderColor: '#D4D4D4' },
                      },
                    }}
                  />
                </Box>
              </Box>

              <Box sx={{ backgroundColor: '#F5F5F5', borderRadius: '8px', p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 18, fontWeight: 400, color: '#171717' }}>
                    Invoice Amount
                  </Typography>
                  <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 600, color: '#171717' }}>
                    {formatCurrency(totalAmount, user?.currencySymbol)}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default InvoiceForm;
