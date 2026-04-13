import { create } from 'zustand';

const initialState = {
  dateFilter: 'month',
  customDateRange: { startDate: null, endDate: null },
  searchQuery: '',
  statusFilter: '',
};

export const useFiltersStore = create((set) => ({
  ...initialState,

  setDateFilter: (filter) => set({ dateFilter: filter }),

  setCustomDateRange: (range) => set({ customDateRange: range }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  setStatusFilter: (status) => set({ statusFilter: status }),

  resetFilters: () => set(initialState),
}));
