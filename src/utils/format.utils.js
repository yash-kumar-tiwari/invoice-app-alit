export const formatCurrency = (amount, symbol = '$') => {
  const num = parseFloat(amount);
  if (isNaN(num)) return `${symbol}0.00`;
  return `${symbol}${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const formatNumber = (num) => {
  const n = parseFloat(num);
  if (isNaN(n)) return '0';
  return n.toLocaleString('en-US');
};

export const formatPercent = (value) => {
  const v = parseFloat(value);
  if (isNaN(v)) return '0.0%';
  return `${v.toFixed(1)}%`;
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

export const capitalizeFirst = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const generateInvoiceNumber = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const timestamp = now.getTime().toString().slice(-6);
  return parseInt(`${year}${month}${day}${timestamp}`);
};

export const calculateDiscountedAmount = (amount, discountPercent) => {
  return amount * (1 - discountPercent / 100);
};

export const calculateItemAmount = (rate, quantity, discountPercent) => {
  const subtotal = rate * quantity;
  return calculateDiscountedAmount(subtotal, discountPercent);
};
