'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  useTheme,
  useMediaQuery,
  Skeleton,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { SimpleLayout } from '@/components/layout';
import { Modal, ConfirmDialog, SearchInput } from '@/components/ui';
import { ItemForm } from '@/components/forms';
import { useAuthStore, useUIStore } from '@/store';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { itemService } from '@/services';
import { formatCurrency } from '@/utils/format.utils';
import { useDebounceSearch } from '@/hooks';

export default function ItemsPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const { showSnackbar } = useUIStore();
  const queryClient = useQueryClient();

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [editItem, setEditItem] = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { searchTerm, debouncedSearch, handleSearch } = useDebounceSearch();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await itemService.exportItems();
      if (response.success && response.data) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `items_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        showSnackbar('Items exported successfully', 'success');
      } else {
        showSnackbar(response.error?.message || 'Failed to export items', 'error');
      }
    } catch (error) {
      showSnackbar('Failed to export items', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated === false) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: itemsResponse, isLoading, isFetching } = useQuery({
    queryKey: ['items', page, pageSize, debouncedSearch],
    queryFn: async () => {
      const response = await itemService.getItems({
        page: page + 1,
        pageSize,
        search: debouncedSearch,
      });
      return response;
    },
    enabled: isAuthenticated,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => itemService.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      showSnackbar('Item deleted successfully', 'success');
      setDeleteItem(null);
    },
    onError: (error) => {
      showSnackbar(error.message || 'Failed to delete item', 'error');
    },
  });

  const handleFormSuccess = useCallback(() => {
    setIsFormOpen(false);
    setEditItem(null);
    queryClient.invalidateQueries({ queryKey: ['items'] });
  }, [queryClient]);

  const handleEdit = useCallback((item) => {
    setEditItem(item);
    setIsFormOpen(true);
  }, []);

  const handleDelete = useCallback((item) => {
    setDeleteItem(item);
  }, []);

  if (isAuthenticated === false) {
    return null;
  }

  const items = itemsResponse?.data || [];
  const totalCount = itemsResponse?.total || 0;

  return (
    <SimpleLayout>
      <Box sx={{ backgroundColor: '#FAFAFA', minHeight: '100vh', px: { xs: 1, sm: 2, md: 3 }, py: { xs: 2, md: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: { xs: 2, md: 4 } }}>
          <IconButton onClick={() => router.push('/dashboard')} sx={{ color: '#404040' }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography
            sx={{
              fontFamily: 'Inter, sans-serif',
              fontSize: { xs: 22, md: 30 },
              fontWeight: 400,
              color: '#171717',
            }}
          >
            Items
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: 3,
          }}
        >
          <Box sx={{ width: { xs: '100%', sm: 448 } }}>
            <SearchInput
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search items..."
              loading={isFetching && searchTerm !== debouncedSearch}
            />
          </Box>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              onClick={handleExport}
              disabled={isExporting}
              startIcon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M14 4H2V6H14V4Z" fill="#404040" />
                  <path d="M12 7H4V9H12V7Z" fill="#404040" />
                  <path d="M9 10H7V12H9V10Z" fill="#404040" />
                </svg>
              }
              sx={{
                height: { xs: 36, sm: 40 },
                borderRadius: '8px',
                borderColor: '#D4D4D4',
                color: '#404040',
                textTransform: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: { xs: 14, sm: 16 },
                fontWeight: 400,
                px: { xs: 1, sm: 2 },
                '&:hover': {
                  borderColor: '#404040',
                  backgroundColor: 'transparent',
                },
              }}
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>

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
                backgroundColor: '#525252',
                color: '#FFFFFF',
                textTransform: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: { xs: 14, sm: 16 },
                fontWeight: 400,
                px: { xs: 2, sm: 3 },
                '&:hover': {
                  backgroundColor: '#404040',
                },
              }}
            >
              {isMobile ? 'Add' : 'Add New Item'}
            </Button>
          </Box>
        </Box>

        <Box
          sx={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E5E5E5',
            borderRadius: '8px',
            boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
            overflow: 'hidden',
          }}
        >
          <TableContainer sx={{ maxHeight: '60vh' }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow
                  sx={{
                    backgroundColor: '#FAFAFA',
                    borderBottom: '1px solid #E5E5E5',
                  }}
                >
                  <TableCell sx={{ width: 80, color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5 }}>
                    Picture
                  </TableCell>
                  <TableCell sx={{ color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5 }}>
                    Item Name
                  </TableCell>
                  <TableCell sx={{ color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>
                    Description
                  </TableCell>
                  <TableCell sx={{ color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5, textAlign: 'right' }}>
                    Sale Rate
                  </TableCell>
                  <TableCell sx={{ color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                    Disc %
                  </TableCell>
                  <TableCell sx={{ color: '#404040', fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, py: 1.5, textAlign: 'center', width: 80 }}>
                    Act
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: pageSize }).map((_, index) => (
                    <TableRow key={index}>
                      <TableCell sx={{ py: 1.5 }}>
                        <Skeleton variant="rounded" width={40} height={40} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }}>
                        <Skeleton variant="text" width={120} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>
                        <Skeleton variant="text" width={150} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'right' }}>
                        <Skeleton variant="text" width={60} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                        <Skeleton variant="text" width={50} />
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'center' }}>
                        <Skeleton variant="circular" width={24} height={24} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : items.length > 0 ? (
                  items.map((item) => (
                    <TableRow
                      key={item.id}
                      sx={{
                        borderBottom: '1px solid #E5E5E5',
                        '&:last-child': { borderBottom: 'none' },
                        '&:hover': { backgroundColor: '#FAFAFA' },
                      }}
                    >
                      <TableCell sx={{ py: 1.5 }}>
                        <Avatar
                          src={item.image}
                          variant="rounded"
                          sx={{ width: 40, height: 40, bgcolor: '#D4D4D4', color: '#737373' }}
                        >
                          {item.name?.[0]}
                        </Avatar>
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }}>
                        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: '#171717' }}>
                          {item.name}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>
                        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#525252', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.description || '-'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'right' }}>
                        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#171717' }}>
                          {formatCurrency(item.saleRate, user?.currencySymbol)}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'right', display: { xs: 'none', lg: 'table-cell' } }}>
                        <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 400, color: '#171717' }}>
                          {item.discountPercent > 0 ? `${item.discountPercent.toFixed(2)}%` : '0.00%'}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5, textAlign: 'center' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item)}
                              sx={{ color: '#737373' }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(item)}
                              sx={{ color: '#737373' }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 8, textAlign: 'center' }}>
                      <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: '#525252' }}>
                        {searchTerm ? 'No items found matching your search.' : 'No items found.'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              px: { xs: 2, sm: 3 },
              py: 2,
              borderTop: '1px solid #E5E5E5',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 400, color: '#525252' }}>
                Rows:
              </Typography>
              <Box
                component="select"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(0);
                }}
                sx={{
                  width: 60,
                  height: 28,
                  border: '1px solid #D4D4D4',
                  borderRadius: '4px',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: 13,
                  fontWeight: 400,
                  color: '#000000',
                  backgroundColor: '#FFFFFF',
                  px: 1,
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
                {totalCount > 0 ? `${page * pageSize + 1}-${Math.min((page + 1) * pageSize, totalCount)}` : '0'} of {totalCount}
              </Typography>

              {totalCount > pageSize && (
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

                  {Array.from({ length: Math.min(Math.ceil(totalCount / pageSize), 3) }, (_, i) => (
                    <Box
                      key={i}
                      onClick={() => setPage(i)}
                      sx={{
                        minWidth: 28,
                        height: 28,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: page === i ? '#525252' : 'transparent',
                        border: '1px solid #D4D4D4',
                        borderRadius: '4px',
                        color: page === i ? '#FFFFFF' : '#404040',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: 13,
                        fontWeight: 400,
                        cursor: 'pointer',
                        px: 1,
                      }}
                    >
                      {i + 1}
                    </Box>
                  ))}

                  <IconButton
                    size="small"
                    disabled={(page + 1) * pageSize >= totalCount}
                    onClick={() => setPage(page + 1)}
                    sx={{ color: (page + 1) * pageSize >= totalCount ? '#737373' : '#737373' }}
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

      <Modal
        open={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditItem(null);
        }}
        title={editItem ? 'Edit Item' : 'New Item'}
        maxWidth="sm"
      >
        <ItemForm
          item={editItem}
          onSuccess={handleFormSuccess}
          onCancel={() => {
            setIsFormOpen(false);
            setEditItem(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={() => deleteItem && deleteMutation.mutate(deleteItem.id)}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteItem?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        loading={deleteMutation.isPending}
      />
    </SimpleLayout>
  );
}
