export const PLATFORM_SETTINGS_STORAGE_KEY = 'naveedpos_platform_settings';
export const PLATFORM_SETTINGS_EVENT = 'naveedpos_platform_settings_updated';

export const DEFAULT_PLATFORM_SETTINGS = {
  bankName: 'Meezan Bank Limited',
  bankAccountTitle: 'Naveed Khan',
  bankAccountNumber: '02010108976543',
  bankIban: 'PK64MEZN0002010108976543',
  jazzCashName: 'JazzCash Wallet',
  jazzCashTitle: 'Naveed Khan',
  jazzCashNumber: '0300-1234567',
  jazzCashIban: '',
  easyPaisaName: 'EasyPaisa Wallet',
  easyPaisaTitle: 'Naveed Khan',
  easyPaisaNumber: '0345-7654321',
  easyPaisaIban: '',
  additionalAccounts: [],
  defaultTrialDays: '14',
  supportPhone: '+92 300 0000000',
  supportEmail: 'support@naveedpos.com',
  allowPublicSignup: true,
  restrictLoginToApproved: false,
  enforceEmailAllowlist: false,
  allowedLoginEmails: '',
  allowedLoginDomains: '',
  allowDemoAccounts: true,
};

const BOOLEAN_SETTING_KEYS = new Set([
  'allowPublicSignup',
  'restrictLoginToApproved',
  'enforceEmailAllowlist',
  'allowDemoAccounts',
]);

/**
 * Merges raw settings into the canonical shape without letting hardcoded defaults
 * overwrite saved values (including intentionally cleared empty strings).
 */
export const normalizePlatformSettings = (raw = null) => {
  const source = raw && typeof raw === 'object' ? raw : {};
  const normalized = {};

  Object.keys(DEFAULT_PLATFORM_SETTINGS).forEach((key) => {
    if (key === 'additionalAccounts') {
      normalized.additionalAccounts = Array.isArray(source.additionalAccounts)
        ? source.additionalAccounts.map((acc, idx) => ({
            id: String(acc?.id || `extra_${idx + 1}`),
            label: String(acc?.label ?? ''),
            channelType: String(acc?.channelType || 'OTHER'),
            title: String(acc?.title ?? ''),
            accountNumber: String(acc?.accountNumber ?? ''),
            iban: String(acc?.iban ?? ''),
            note: String(acc?.note ?? ''),
          }))
        : [];
    } else if (BOOLEAN_SETTING_KEYS.has(key)) {
      normalized[key] =
        source[key] !== undefined ? Boolean(source[key]) : DEFAULT_PLATFORM_SETTINGS[key];
    } else {
      normalized[key] =
        source[key] !== undefined && source[key] !== null
          ? String(source[key])
          : DEFAULT_PLATFORM_SETTINGS[key];
    }
  });

  return normalized;
};

export const readCachedPlatformSettings = () => {
  try {
    const raw = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return normalizePlatformSettings(parsed);
  } catch {
    return null;
  }
};

export const saveCachedPlatformSettings = (settings) => {
  const normalized = normalizePlatformSettings(settings);
  try {
    localStorage.setItem(PLATFORM_SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLATFORM_SETTINGS_EVENT, { detail: normalized }));
  }
  return normalized;
};

export const buildOfficialPaymentAccountCards = (settingsRaw) => {
  const s = normalizePlatformSettings(settingsRaw);

  const primaryCards = [
    {
      id: 'bank_primary',
      kind: 'bank',
      channelType: 'BANK_TRANSFER',
      name: s.bankName || 'Bank Account',
      title: s.bankAccountTitle,
      accountNumber: s.bankAccountNumber,
      iban: s.bankIban,
      subtitle: 'Direct Bank / IBFT Transfer',
    },
    {
      id: 'jazzcash',
      kind: 'jazzcash',
      channelType: 'JAZZCASH',
      name: s.jazzCashName || 'JazzCash Wallet',
      title: s.jazzCashTitle,
      accountNumber: s.jazzCashNumber,
      iban: s.jazzCashIban,
      subtitle: 'Instant App or Retailer Transfer',
    },
    {
      id: 'easypaisa',
      kind: 'easypaisa',
      channelType: 'EASYPAISA',
      name: s.easyPaisaName || 'EasyPaisa Wallet',
      title: s.easyPaisaTitle,
      accountNumber: s.easyPaisaNumber,
      iban: s.easyPaisaIban,
      subtitle: 'Instant App or Retailer Transfer',
    },
  ];

  const extraCards = (s.additionalAccounts || []).map((acc, idx) => ({
    id: acc.id || `extra_${idx + 1}`,
    kind: 'additional',
    channelType: acc.channelType || 'OTHER',
    name: acc.label || 'Additional Payment Account',
    title: acc.title || '',
    accountNumber: acc.accountNumber || '',
    iban: acc.iban || '',
    subtitle: acc.note || 'Official Payment Channel',
  }));

  return [...primaryCards, ...extraCards].filter(
    (card) => card.name || card.title || card.accountNumber || card.iban
  );
};

/**
 * Copies text cleanly using Clipboard API first, with a reliable hidden textarea fallback
 * for restricted clipboard permissions or non-secure browser contexts.
 */
export const copyToClipboard = async (text) => {
  const value = String(text ?? '');
  if (!value) return false;

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
};
