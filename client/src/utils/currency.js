// Currency Formatter for Pakistani Rupee (PKR / Rs.)
export const CURRENCY_SYMBOL = 'Rs.';

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  // Format with commas, e.g. Rs. 1,250 or Rs. 1,250.50
  return `Rs. ${num.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};

/**
 * Safe number formatting helper that never throws TypeError: Cannot read properties of undefined (reading 'toLocaleString')
 */
export const formatNumber = (val) => {
  if (val === null || val === undefined || val === '') return '0';
  const num = Number(val);
  return isNaN(num) ? '0' : num.toLocaleString();
};

/**
 * Safe limit formatter (handling null, -1, >= 99999 as "Unlimited")
 */
export const formatLimitDisplay = (val, unit = '') => {
  if (
    val === null ||
    val === undefined ||
    val === '' ||
    val === -1 ||
    Number(val) >= 99999 ||
    String(val).toLowerCase() === 'unlimited'
  ) {
    return 'Unlimited';
  }
  const num = Number(val);
  if (isNaN(num)) return 'Unlimited';
  return `${num.toLocaleString()}${unit ? ` ${unit}` : ''}`;
};

// Common Pakistani Banknotes for POS Quick-Tender
export const PAKISTANI_BANKNOTES = [50, 100, 500, 1000, 5000];
