import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';

dayjs.extend(relativeTime);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

export const formatDate = (date, format = 'DD-MMM-YYYY') => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date) => {
  return dayjs(date).format('DD-MMM-YYYY HH:mm');
};

export const getRelativeTime = (date) => {
  return dayjs(date).fromNow();
};

export const getDateRange = (filter) => {
  const now = dayjs();
  const today = now.format('YYYY-MM-DD');
  
  switch (filter) {
    case 'today':
      return { from: today, to: today };
    case 'week': {
      const startOfWeek = now.startOf('week').format('YYYY-MM-DD');
      const endOfWeek = now.endOf('week').format('YYYY-MM-DD');
      return { from: startOfWeek, to: endOfWeek };
    }
    case 'month': {
      const startOfMonth = now.startOf('month').format('YYYY-MM-DD');
      const endOfMonth = now.endOf('month').format('YYYY-MM-DD');
      return { from: startOfMonth, to: endOfMonth };
    }
    case 'year': {
      const startOfYear = now.startOf('year').format('YYYY-MM-DD');
      const endOfYear = now.endOf('year').format('YYYY-MM-DD');
      return { from: startOfYear, to: endOfYear };
    }
    default:
      return { from: now.startOf('month').format('YYYY-MM-DD'), to: now.endOf('month').format('YYYY-MM-DD') };
  }
};

export const isDateInRange = (date, start, end) => {
  const d = dayjs(date);
  return d.isSameOrAfter(start) && d.isSameOrBefore(end);
};

export const getMonthLabel = (monthStr) => {
  return dayjs(monthStr).format('MMM YYYY');
};

export const formatDateForApi = (date) => {
  if (!date) return null;
  return dayjs(date).format('YYYY-MM-DD');
};

export { dayjs };
