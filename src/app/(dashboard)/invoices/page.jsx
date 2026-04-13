'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Typography,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  Skeleton,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { SimpleLayout } from '@/components/layout';
import { Modal as CustomModal, ConfirmDialog, SearchInput } from '@/components/ui';
import { InvoiceForm } from '@/components/forms';
import { useAuthStore, useUIStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { invoiceService } from '@/services';
import { formatDate, getDateRange, getMonthLabel, dayjs } from '@/utils/date.utils';
import { formatCurrency } from '@/utils/format.utils';
import { useDebounceSearch } from '@/hooks';

const generatePrintHTML = (invoice, user) => {
  const company = user?.company || {};
  const currencySymbol = company?.currencySymbol || '$';
  const companyName = company?.companyName || company?.name || 'Your Company';
  const companyAddress = company?.address || '';
  const companyCity = company?.city || '';
  const companyPhone = company?.phone || '';
  const companyEmail = company?.email || '';
  
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };
  
  const formatCurrency = (amount) => {
    const num = parseFloat(amount) || 0;
    return `${currencySymbol}${num.toFixed(2)}`;
  };
  
  const lines = invoice.lines || [];
  const subTotal = parseFloat(invoice.subTotal) || 0;
  const taxPercent = parseFloat(invoice.taxPercentage) || 0;
  const taxAmount = parseFloat(invoice.taxAmount) || 0;
  const total = parseFloat(invoice.total) || 0;
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice ${invoice.invoiceNumber || ''}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 12px; color: #1a1a1a; line-height: 1.5; padding: 30px; background: #f5f5f5; }
    .invoice-wrapper { max-width: 800px; margin: 0 auto; background: #ffffff; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .invoice-header { background: #1a1a1a; color: #ffffff; padding: 40px; }
    .header-content { display: flex; justify-content: space-between; align-items: flex-start; }
    .company-details h1 { font-size: 28px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px; }
    .company-details p { font-size: 12px; opacity: 0.8; margin-bottom: 2px; }
    .invoice-info { text-align: right; }
    .invoice-info h2 { font-size: 32px; font-weight: 700; letter-spacing: 2px; margin-bottom: 12px; }
    .invoice-info .detail { font-size: 12px; margin-bottom: 4px; opacity: 0.9; }
    .invoice-info .detail strong { font-weight: 600; }
    .invoice-body { padding: 40px; }
    .section-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #666666; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #e5e5e5; }
    .bill-to-section { margin-bottom: 40px; }
    .bill-to-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
    .customer-box { background: #fafafa; padding: 20px; border-radius: 8px; }
    .customer-box .name { font-size: 16px; font-weight: 600; color: #1a1a1a; margin-bottom: 8px; }
    .customer-box .info { font-size: 12px; color: #525252; margin-bottom: 2px; }
    .items-section { margin-bottom: 40px; }
    .items-table { width: 100%; border-collapse: collapse; }
    .items-table thead { background: #1a1a1a; color: #ffffff; }
    .items-table th { padding: 14px 16px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; }
    .items-table th:nth-child(1) { width: 45%; }
    .items-table th:nth-child(2) { width: 12%; text-align: center; }
    .items-table th:nth-child(3) { width: 15%; text-align: right; }
    .items-table th:nth-child(4) { width: 13%; text-align: right; }
    .items-table th:nth-child(5) { width: 15%; text-align: right; }
    .items-table tbody tr { border-bottom: 1px solid #e5e5e5; }
    .items-table tbody tr:last-child { border-bottom: none; }
    .items-table td { padding: 16px; font-size: 12px; vertical-align: middle; }
    .items-table td:nth-child(2) { text-align: center; }
    .items-table td:nth-child(3) { text-align: right; }
    .items-table td:nth-child(4) { text-align: right; }
    .items-table td:nth-child(5) { text-align: right; }
    .item-name { font-weight: 600; color: #1a1a1a; }
    .item-description { font-size: 11px; color: #737373; margin-top: 4px; }
    .summary-section { display: flex; justify-content: flex-end; }
    .summary-table { width: 280px; }
    .summary-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #e5e5e5; }
    .summary-row:last-child { border-bottom: none; }
    .summary-row .label { color: #525252; font-size: 12px; }
    .summary-row .value { font-weight: 600; color: #1a1a1a; font-size: 12px; }
    .summary-row.total { background: #1a1a1a; color: #ffffff; padding: 20px; margin-top: 8px; border-radius: 8px; border-bottom: none; }
    .summary-row.total .label { font-size: 14px; font-weight: 600; color: #ffffff; }
    .summary-row.total .value { font-size: 20px; font-weight: 700; color: #ffffff; }
    .notes-section { margin-top: 40px; padding-top: 24px; border-top: 1px solid #e5e5e5; }
    .notes-content { background: #fafafa; padding: 16px; border-radius: 6px; font-size: 12px; color: #525252; line-height: 1.6; }
    .invoice-footer { background: #fafafa; padding: 24px 40px; text-align: center; font-size: 11px; color: #737373; border-top: 1px solid #e5e5e5; }
    .invoice-footer p { margin-bottom: 4px; }
    @media print { body { padding: 0; background: #ffffff; } .invoice-wrapper { box-shadow: none; max-width: 100%; } }
    @page { size: A4; margin: 0; }
  </style>
</head>
<body>
  <div class="invoice-wrapper">
    <div class="invoice-header">
      <div class="header-content">
        <div class="company-details">
          <h1>${companyName}</h1>
          ${companyAddress ? `<p>${companyAddress}</p>` : ''}
          ${companyCity ? `<p>${companyCity}</p>` : ''}
          ${companyPhone ? `<p>Phone: ${companyPhone}</p>` : ''}
          ${companyEmail ? `<p>Email: ${companyEmail}</p>` : ''}
        </div>
        <div class="invoice-info">
          <h2>INVOICE</h2>
          <div class="detail"><strong>Invoice #:</strong> ${invoice.invoiceNumber || 'N/A'}</div>
          <div class="detail"><strong>Date:</strong> ${formatDate(invoice.date)}</div>
          ${invoice.dueDate ? `<div class="detail"><strong>Due Date:</strong> ${formatDate(invoice.dueDate)}</div>` : ''}
        </div>
      </div>
    </div>
    <div class="invoice-body">
      <div class="bill-to-section">
        <div class="section-title">Bill To</div>
        <div class="bill-to-grid">
          <div class="customer-box">
            <div class="name">${invoice.customerName || 'N/A'}</div>
            ${invoice.address ? `<div class="info">${invoice.address}</div>` : ''}
            ${invoice.city ? `<div class="info">${invoice.city}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="items-section">
        <div class="section-title">Items</div>
        <table class="items-table">
          <thead>
            <tr><th>Description</th><th>Qty</th><th>Rate</th><th>Discount</th><th>Amount</th></tr>
          </thead>
          <tbody>
            ${lines.length > 0 ? lines.map(item => {
              const quantity = parseFloat(item.quantity) || 0;
              const rate = parseFloat(item.rate) || 0;
              const discount = parseFloat(item.discountPercent) || 0;
              const amount = quantity * rate * (1 - discount / 100);
              return `<tr><td><div class="item-name">${item.description || 'Item'}</div></td><td>${quantity}</td><td>${formatCurrency(rate)}</td><td>${discount > 0 ? discount.toFixed(2) + '%' : '-'}</td><td>${formatCurrency(amount)}</td></tr>`;
            }).join('') : '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #737373;">No items</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="summary-section">
        <div class="summary-table">
          <div class="summary-row"><span class="label">Sub Total</span><span class="value">${formatCurrency(subTotal)}</span></div>
          ${taxPercent > 0 ? `<div class="summary-row"><span class="label">Tax (${taxPercent.toFixed(2)}%)</span><span class="value">${formatCurrency(taxAmount)}</span></div>` : ''}
          <div class="summary-row total"><span class="label">Total Due</span><span class="value">${formatCurrency(total)}</span></div>
        </div>
      </div>
      ${invoice.notes ? `<div class="notes-section"><div class="section-title">Notes</div><div class="notes-content">${invoice.notes}</div></div>` : ''}
    </div>
    <div class="invoice-footer">
      <p>Thank you for your business!</p>
      <p>Please remit payment within the specified due date.</p>
    </div>
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 300); };</script>
</body>
</html>`;
};

const QUICK_FILTERS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'year', label: 'Year' },
  { key: 'custom', label: 'Custom' },
];

const TrendChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120, color: '#737373' }}>
        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14 }}>No data</Typography>
      </Box>
    );
  }

  const maxAmount = Math.max(...data.map(d => d.amountSum));
  const height = 120;
  const width = 100;
  const padding = 10;

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height, px: 1 }}>
      {data.map((item, index) => {
        const barHeight = maxAmount > 0 ? ((item.amountSum / maxAmount) * (height - padding * 2)) : 0;
        return (
          <Box
            key={index}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flex: 1,
            }}
          >
            <Box
              sx={{
                width: '70%',
                height: barHeight,
                backgroundColor: '#171717',
                borderRadius: '2px 2px 0 0',
                minHeight: 4,
              }}
              title={`${getMonthLabel(item.monthStart)}: ${formatCurrency(item.amountSum)}`}
            />
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: '#737373', mt: 0.5 }}>
              {dayjs(item.monthStart).format('MMM')}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
};

const TopItemsChart = ({ data, currencySymbol }) => {
  if (!data || data.length === 0) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120, color: '#737373' }}>
        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14 }}>No data</Typography>
      </Box>
    );
  }

  const colors = ['#171717', '#404040', '#525252', '#737373', '#A3A3A3', '#D4D4D4'];
  const total = data.reduce((sum, item) => sum + item.amountSum, 0);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, height: 120, overflow: 'hidden' }}>
      {data.slice(0, 5).map((item, index) => {
        const percentage = total > 0 ? ((item.amountSum / total) * 100).toFixed(1) : 0;
        return (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: colors[index],
                minWidth: 8,
              }}
            />
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: 12,
                color: '#404040',
                flex: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={`${item.itemName}: ${formatCurrency(item.amountSum)} (${percentage}%)`}
            >
              {item.itemName}
            </Typography>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#171717' }}>
              {percentage}%
            </Typography>
          </Box>
        );
      })}
      {data.length > 5 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: colors[5], minWidth: 8 }} />
          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#404040', flex: 1 }}>
            Others
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default function InvoicesPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { showSnackbar } = useUIStore();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [editInvoice, setEditInvoice] = useState(null);
  const [deleteInvoice, setDeleteInvoice] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [dateFilter, setDateFilter] = useState('month');
  const [customDateRange, setCustomDateRange] = useState({ from: '', to: '' });
  const [isExporting, setIsExporting] = useState(false);
  const [columnMenuAnchor, setColumnMenuAnchor] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [visibleColumns, setVisibleColumns] = useState({
    invoiceNumber: true,
    date: true,
    customerName: true,
    itemsCount: true,
    subTotal: true,
    taxPercentage: true,
    taxAmount: true,
    total: true,
    actions: true,
  });

  const { searchTerm, debouncedSearch, handleSearch } = useDebounceSearch();

  const dateRange = useMemo(() => {
    if (dateFilter === 'custom') {
      return customDateRange;
    }
    return getDateRange(dateFilter);
  }, [dateFilter, customDateRange]);

  useEffect(() => {
    if (isAuthenticated === false) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: invoicesData, isLoading: invoicesLoading, refetch: refetchInvoices } = useQuery({
    queryKey: ['invoices', dateRange.from, dateRange.to, page, pageSize, debouncedSearch],
    queryFn: async () => {
      const response = await invoiceService.getInvoices({
        from: dateRange.from,
        to: dateRange.to,
        page: page + 1,
        pageSize,
        search: debouncedSearch,
      });
      return response;
    },
    enabled: isAuthenticated,
  });

  const { data: metricsData, isLoading: metricsLoading } = useQuery({
    queryKey: ['invoiceMetrics', dateRange.from, dateRange.to],
    queryFn: async () => {
      const response = await invoiceService.getMetrics(dateRange.from, dateRange.to);
      return response;
    },
    enabled: isAuthenticated,
  });

  const { data: trendData, isLoading: trendLoading } = useQuery({
    queryKey: ['invoiceTrend'],
    queryFn: async () => {
      const response = await invoiceService.getTrend12M();
      return response;
    },
    enabled: isAuthenticated,
  });

  const { data: topItemsData, isLoading: topItemsLoading } = useQuery({
    queryKey: ['topItems'],
    queryFn: async () => {
      const response = await invoiceService.getTopItems(6);
      return response;
    },
    enabled: isAuthenticated,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => invoiceService.deleteInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['invoiceMetrics'] });
      showSnackbar('Invoice deleted successfully', 'success');
      setDeleteInvoice(null);
    },
    onError: (error) => {
      showSnackbar(error.message || 'Failed to delete invoice', 'error');
    },
  });

  const handleFormSuccess = useCallback(() => {
    setIsFormOpen(false);
    setEditInvoice(null);
    queryClient.invalidateQueries({ queryKey: ['invoices'] });
    queryClient.invalidateQueries({ queryKey: ['invoiceMetrics'] });
    queryClient.invalidateQueries({ queryKey: ['nextInvoiceNo'] });
  }, [queryClient]);

  const handleEdit = useCallback((invoice) => {
    setEditInvoice(invoice);
    setIsFormOpen(true);
  }, []);

  const handleDelete = useCallback((invoice) => {
    setDeleteInvoice(invoice);
  }, []);

  const handlePrint = useCallback(async (invoice) => {
    try {
      const response = await invoiceService.getInvoice(invoice.id);
      if (response.success) {
        const invoiceData = response.data;
        const printWindow = window.open('', '_blank');
        
        if (printWindow) {
          printWindow.document.write(generatePrintHTML(invoiceData, user));
          printWindow.document.close();
          printWindow.onload = () => {
            printWindow.print();
          };
        }
      } else {
        showSnackbar('Failed to load invoice for printing', 'error');
      }
    } catch (error) {
      showSnackbar('Failed to print invoice', 'error');
    }
  }, [showSnackbar, user]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await invoiceService.exportInvoices({
        from: dateRange.from,
        to: dateRange.to,
      });
      if (response.success && response.data) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoices_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        showSnackbar('Invoices exported successfully', 'success');
      } else {
        showSnackbar(response.error?.message || 'Failed to export invoices', 'error');
      }
    } catch (error) {
      showSnackbar('Failed to export invoices', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleColumnToggle = (column) => {
    setVisibleColumns(prev => ({
      ...prev,
      [column]: !prev[column],
    }));
  };

  if (isAuthenticated === false) {
    return null;
  }

  const allInvoices = invoicesData?.data || [];
  const filteredInvoices = useMemo(() => {
    if (!debouncedSearch) return allInvoices;
    const search = debouncedSearch.toLowerCase();
    return allInvoices.filter(invoice =>
      invoice.invoiceNumber?.toString().toLowerCase().includes(search) ||
      invoice.customerName?.toLowerCase().includes(search)
    );
  }, [allInvoices, debouncedSearch]);

  const computedMetrics = useMemo(() => {
    const count = allInvoices.length;
    const total = allInvoices.reduce((sum, inv) => sum + (parseFloat(inv.total) || 0), 0);
    return { invoiceCount: count, totalAmount: total };
  }, [allInvoices]);

  const paginatedInvoices = useMemo(() => {
    const start = page * pageSize;
    return filteredInvoices.slice(start, start + pageSize);
  }, [filteredInvoices, page, pageSize]);

  const metrics = useMemo(() => {
    if (metricsData?.data && metricsData.data.length > 0) {
      return metricsData.data[0];
    }
    return computedMetrics;
  }, [metricsData, computedMetrics]);
  
  const trend = useMemo(() => {
    if (trendData?.data?.length > 0) return trendData.data;
    const grouped = {};
    allInvoices.forEach(inv => {
      const month = dayjs(inv.date).startOf('month').format('YYYY-MM-DD');
      grouped[month] = (grouped[month] || 0) + (parseFloat(inv.total) || 0);
    });
    return Object.entries(grouped).map(([monthStart, amountSum]) => ({ monthStart, amountSum })).sort((a, b) => a.monthStart.localeCompare(b.monthStart));
  }, [trendData, allInvoices]);
  
  const topItems = useMemo(() => {
    if (topItemsData?.data?.length > 0) return topItemsData.data;
    return [];
  }, [topItemsData]);
  
  const currencySymbol = user?.company?.currencySymbol || '$';

  const getFilterLabel = () => {
    switch (dateFilter) {
      case 'today': return 'Today';
      case 'week': return 'This Week';
      case 'month': return 'This Month';
      case 'year': return 'This Year';
      case 'custom': return 'Custom Range';
      default: return 'This Month';
    }
  };

  return (
    <SimpleLayout>
      <Box sx={{ backgroundColor: '#FAFAFA', minHeight: '100vh', px: { xs: 1, sm: 2, md: 3 }, py: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', mb: 3, gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton onClick={() => router.push('/dashboard')} sx={{ color: '#404040' }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography
              sx={{
                fontFamily: 'Inter, sans-serif',
                fontSize: { xs: 20, md: 24 },
                fontWeight: 400,
                color: '#171717',
              }}
            >
              Invoices
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {QUICK_FILTERS.map(filter => (
              <Button
                key={filter.key}
                variant={dateFilter === filter.key ? 'contained' : 'outlined'}
                onClick={() => {
                  setDateFilter(filter.key);
                  setPage(0);
                }}
                sx={{
                  height: { xs: 32, sm: 36 },
                  borderRadius: '6px',
                  backgroundColor: dateFilter === filter.key ? '#171717' : 'transparent',
                  borderColor: '#D4D4D4',
                  color: dateFilter === filter.key ? '#FFFFFF' : '#404040',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: { xs: 12, sm: 14 },
                  px: { xs: 1, sm: 2 },
                  minWidth: 'auto',
                  '&:hover': {
                    backgroundColor: dateFilter === filter.key ? '#171717' : '#FAFAFA',
                    borderColor: '#D4D4D4',
                  },
                }}
              >
                {filter.label}
              </Button>
            ))}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 200px' }, minWidth: 0, backgroundColor: '#FFFFFF', borderRadius: '8px', p: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373', mb: 0.5 }}>
              {getFilterLabel()}
            </Typography>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: { xs: 24, sm: 28 }, fontWeight: 600, color: '#171717' }}>
              {metrics.invoiceCount}
            </Typography>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373' }}>
              # Invoices
            </Typography>
          </Box>

          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 200px' }, minWidth: 0, backgroundColor: '#FFFFFF', borderRadius: '8px', p: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373', mb: 0.5 }}>
              {getFilterLabel()}
            </Typography>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: { xs: 24, sm: 28 }, fontWeight: 600, color: '#171717' }}>
              {formatCurrency(metrics.totalAmount, currencySymbol)}
            </Typography>
            <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373' }}>
              Total Amount
            </Typography>
          </Box>

          {!isTablet && (
            <Box sx={{ flex: 1.5, minWidth: 250, backgroundColor: '#FFFFFF', borderRadius: '8px', p: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373', mb: 1 }}>
                Last 12 Months
              </Typography>
              {trendLoading ? (
                <Box sx={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ color: '#737373' }}>Loading...</Typography>
                </Box>
              ) : (
                <TrendChart data={trend} />
              )}
            </Box>
          )}

          {!isTablet && (
            <Box sx={{ flex: 1, minWidth: 200, backgroundColor: '#FFFFFF', borderRadius: '8px', p: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#737373', mb: 1 }}>
                Top Items
              </Typography>
              {topItemsLoading ? (
                <Box sx={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography sx={{ color: '#737373' }}>Loading...</Typography>
                </Box>
              ) : (
                <TopItemsChart data={topItems} currencySymbol={currencySymbol} />
              )}
            </Box>
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' }, gap: 2, mb: 3 }}>
          <Box sx={{ width: { xs: '100%', sm: 320 } }}>
            <SearchInput
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search by Invoice No, Customer..."
              loading={false}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={
                <svg width="14" height="16" viewBox="0 0 14 16" fill="none">
                  <path d="M7 3V13M3 7H13" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              }
              onClick={() => setIsFormOpen(true)}
              sx={{
                height: { xs: 36, sm: 40 },
                borderRadius: '8px',
                backgroundColor: '#171717',
                color: '#FFFFFF',
                textTransform: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: { xs: 14, sm: 16 },
                fontWeight: 400,
                px: { xs: 2, sm: 3 },
                '&:hover': { backgroundColor: '#171717' },
              }}
            >
              {isMobile ? 'New' : 'New Invoice'}
            </Button>

            {!isMobile && (
              <Button
                variant="outlined"
                onClick={handleExport}
                disabled={isExporting}
                startIcon={
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M14 4H2V6H14V4Z" fill="#000000" />
                    <path d="M12 7H4V9H12V7Z" fill="#000000" />
                    <path d="M9 10H7V12H9V10Z" fill="#000000" />
                  </svg>
                }
                sx={{
                  height: 40,
                  borderRadius: '8px',
                  borderColor: '#D4D4D4',
                  color: '#000000',
                  textTransform: 'none',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 16,
                  fontWeight: 400,
                  px: 3,
                  '&:hover': { borderColor: '#D4D4D4', backgroundColor: 'transparent' },
                }}
              >
                {isExporting ? 'Exporting...' : 'Export'}
              </Button>
            )}

            <Button
              variant="outlined"
              onClick={(e) => setColumnMenuAnchor(e.currentTarget)}
              startIcon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="2" y="3" width="5" height="2" fill="#000000" />
                  <rect x="2" y="7" width="12" height="2" fill="#000000" />
                  <rect x="2" y="11" width="8" height="2" fill="#000000" />
                </svg>
              }
              sx={{
                height: { xs: 36, sm: 42 },
                borderRadius: '8px',
                borderColor: '#D4D4D4',
                color: '#000000',
                textTransform: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: { xs: 12, sm: 16 },
                fontWeight: 400,
                px: { xs: 1, sm: 3 },
                display: { xs: 'none', sm: 'flex' },
                '&:hover': { borderColor: '#D4D4D4', backgroundColor: 'transparent' },
              }}
            >
              Columns
            </Button>
            <Menu
              anchorEl={columnMenuAnchor}
              open={Boolean(columnMenuAnchor)}
              onClose={() => setColumnMenuAnchor(null)}
            >
              {Object.entries(visibleColumns).map(([key, value]) => (
                <MenuItem key={key} onClick={() => handleColumnToggle(key)}>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={() => {}}
                    style={{ marginRight: 8 }}
                  />
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </MenuItem>
              ))}
            </Menu>
          </Box>
        </Box>

        <Box sx={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E5E5', borderRadius: '8px', overflow: 'hidden' }}>
          <TableContainer sx={{ maxHeight: '60vh' }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#FAFAFA', borderBottom: '1px solid #E5E5E5' }}>
                  {visibleColumns.invoiceNumber && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1 }}>Invoice No</TableCell>
                  )}
                  {visibleColumns.date && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, display: { xs: 'none', md: 'table-cell' } }}>Date</TableCell>
                  )}
                  {visibleColumns.customerName && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1 }}>Customer</TableCell>
                  )}
                  {visibleColumns.itemsCount && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'center', display: { xs: 'none', lg: 'table-cell' } }}>Items</TableCell>
                  )}
                  {visibleColumns.subTotal && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>Sub Total</TableCell>
                  )}
                  {visibleColumns.taxPercentage && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>Tax %</TableCell>
                  )}
                  {visibleColumns.taxAmount && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>Tax Amt</TableCell>
                  )}
                  {visibleColumns.total && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'right' }}>Total</TableCell>
                  )}
                  {visibleColumns.actions && (
                    <TableCell sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: '#404040', py: 1.5, px: 1, textAlign: 'center', width: 100 }}>Act</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {invoicesLoading ? (
                  Array.from({ length: pageSize }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ py: 1.5, px: 1 }}>
                        <Skeleton variant="text" width={60} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', md: 'table-cell' } }}>
                        <Skeleton variant="text" width={80} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1 }}>
                        <Skeleton variant="text" width={100} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', lg: 'table-cell' } }}>
                        <Skeleton variant="text" width={30} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', lg: 'table-cell' } }}>
                        <Skeleton variant="text" width={60} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', lg: 'table-cell' } }}>
                        <Skeleton variant="text" width={40} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', lg: 'table-cell' } }}>
                        <Skeleton variant="text" width={60} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1 }}>
                        <Skeleton variant="text" width={70} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, px: 1, textAlign: 'center' }}>
                        <Skeleton variant="circular" width={24} height={24} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedInvoices.length > 0 ? (
                  paginatedInvoices.map((invoice) => (
                    <TableRow key={invoice.id} sx={{ borderBottom: '1px solid #F5F5F5' }}>
                      {visibleColumns.invoiceNumber && (
                        <TableCell sx={{ py: 1.5, px: 1 }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#171717' }}>
                            {invoice.invoiceNumber || invoice.invoiceId}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.date && (
                        <TableCell sx={{ py: 1.5, px: 1, display: { xs: 'none', md: 'table-cell' } }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252' }}>
                            {formatDate(invoice.date)}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.customerName && (
                        <TableCell sx={{ py: 1.5, px: 1 }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {invoice.customerName}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.itemsCount && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'center', display: { xs: 'none', lg: 'table-cell' } }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252' }}>
                            {invoice.itemsCount || 0}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.subTotal && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252' }}>
                            {formatCurrency(invoice.subTotal || 0, currencySymbol)}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.taxPercentage && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252' }}>
                            {(invoice.taxPercentage || 0).toFixed(2)}%
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.taxAmount && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252' }}>
                            {formatCurrency(invoice.taxAmount || 0, currencySymbol)}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.total && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'right', backgroundColor: '#FAFAFA' }}>
                          <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#171717' }}>
                            {formatCurrency(invoice.total || 0, currencySymbol)}
                          </Typography>
                        </TableCell>
                      )}
                      {visibleColumns.actions && (
                        <TableCell sx={{ py: 1.5, px: 1, textAlign: 'center' }}>
                          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                            <IconButton size="small" sx={{ color: '#A3A3A3' }} onClick={() => handlePrint(invoice)} title="Print">
                              <PrintIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" sx={{ color: '#A3A3A3' }} onClick={() => handleEdit(invoice)} title="Edit">
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" sx={{ color: '#A3A3A3' }} onClick={() => handleDelete(invoice)} title="Delete">
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} sx={{ py: 8, textAlign: 'center' }}>
                      <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#525252' }}>
                        No invoices found.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', gap: 2, px: { xs: 2, sm: 3 }, py: 2, borderTop: '1px solid #E5E5E5' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 400, color: '#525252' }}>
                Rows:
              </Typography>
              <Box
                component="select"
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
                sx={{
                  width: 56,
                  height: 29,
                  border: '1px solid #D4D4D4',
                  borderRadius: '4px',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 14,
                  color: '#000000',
                  backgroundColor: '#FFFFFF',
                  px: 1.5,
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 400, color: '#525252' }}>
                {filteredInvoices.length > 0 ? `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, filteredInvoices.length)}` : '0'} of {filteredInvoices.length}
              </Typography>

              {filteredInvoices.length > pageSize && (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <IconButton
                    size="small"
                    disabled={page === 0}
                    onClick={() => setPage(page - 1)}
                    sx={{ color: page === 0 ? '#737373' : '#737373' }}
                  >
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
                      <path d="M8 2L3 8L8 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </IconButton>

                  {Array.from({ length: Math.min(Math.ceil(filteredInvoices.length / pageSize), 3) }, (_, i) => (
                    <Box
                      key={i}
                      onClick={() => setPage(i)}
                      sx={{
                        minWidth: 24,
                        height: 24,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        backgroundColor: page === i ? '#525252' : 'transparent',
                        color: page === i ? '#FFFFFF' : '#404040',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 12,
                        fontWeight: 400,
                      }}
                    >
                      {i + 1}
                    </Box>
                  ))}

                  <IconButton
                    size="small"
                    disabled={(page + 1) * pageSize >= filteredInvoices.length}
                    onClick={() => setPage(page + 1)}
                    sx={{ color: (page + 1) * pageSize >= filteredInvoices.length ? '#737373' : '#737373' }}
                  >
                    <svg width="10" height="16" viewBox="0 0 10 16" fill="none">
                      <path d="M2 2L7 8L2 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </IconButton>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      <CustomModal
        open={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditInvoice(null); }}
        title={editInvoice ? 'Edit Invoice' : 'New Invoice'}
        maxWidth="md"
      >
        <InvoiceForm
          invoice={editInvoice}
          onSuccess={handleFormSuccess}
          onCancel={() => { setIsFormOpen(false); setEditInvoice(null); }}
        />
      </CustomModal>

      <ConfirmDialog
        open={!!deleteInvoice}
        onClose={() => setDeleteInvoice(null)}
        onConfirm={() => deleteInvoice && deleteMutation.mutate(deleteInvoice.id)}
        title="Delete Invoice"
        message={`Are you sure you want to delete invoice "${deleteInvoice?.invoiceNumber}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={deleteMutation.isPending}
      />
    </SimpleLayout>
  );
}
