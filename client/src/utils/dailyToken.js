/**
 * Per-tenant Daily Auto-Incrementing Token Utility (#01, #02, ...)
 * Resets automatically at local midnight (YYYY-MM-DD).
 */

const getLocalDateKey = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getStorageKey = (tenantId = 'default_store') =>
  `naveedpos_daily_token_${tenantId || 'default_store'}_${getLocalDateKey()}`;

export const formatTokenNumber = (num) => {
  const parsed = parseInt(String(num || '').replace(/[^0-9]/g, ''), 10);
  const safe = !isNaN(parsed) && parsed > 0 ? parsed : 1;
  return `#${String(safe).padStart(2, '0')}`;
};

export const peekNextDailyToken = (tenantId = 'default_store') => {
  try {
    const raw = localStorage.getItem(getStorageKey(tenantId));
    const lastUsed = parseInt(raw || '0', 10) || 0;
    return formatTokenNumber(lastUsed + 1);
  } catch {
    return '#01';
  }
};

export const consumeNextDailyToken = (tenantId = 'default_store') => {
  try {
    const key = getStorageKey(tenantId);
    const lastUsed = parseInt(localStorage.getItem(key) || '0', 10) || 0;
    const nextVal = lastUsed + 1;
    localStorage.setItem(key, String(nextVal));
    return formatTokenNumber(nextVal);
  } catch {
    return '#01';
  }
};

export const syncDailyTokenFloor = (tenantId = 'default_store', serverToken = '') => {
  try {
    const parsed = parseInt(String(serverToken || '').replace(/[^0-9]/g, ''), 10);
    if (isNaN(parsed) || parsed <= 0) return;
    const key = getStorageKey(tenantId);
    const current = parseInt(localStorage.getItem(key) || '0', 10) || 0;
    if (parsed > current) {
      localStorage.setItem(key, String(parsed));
    }
  } catch {
    // Ignore storage restriction
  }
};
