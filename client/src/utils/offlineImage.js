/**
 * Offline-Safe Product Image System for NaveedPOS
 * Guarantees zero network calls and eliminates net::ERR_INTERNET_DISCONNECTED errors
 * when operating offline or when external image URLs fail to load.
 */

// Elegant, lightweight SVG vector placeholders encoded as Data URIs
const createSvgDataUri = (bgStart, bgEnd, iconSvg, label) => {
  const cleanLabel = (label || 'PRODUCT').toUpperCase().slice(0, 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgStart}"/>
        <stop offset="100%" stop-color="${bgEnd}"/>
      </linearGradient>
    </defs>
    <rect width="200" height="200" rx="16" fill="url(#g)"/>
    <g transform="translate(60, 48) scale(1.6)" stroke="#ffffff" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      ${iconSvg}
    </g>
    <rect x="20" y="148" width="160" height="26" rx="6" fill="#0f172a" fill-opacity="0.6"/>
    <text x="100" y="165" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="10" font-weight="800" fill="#f8fafc" text-anchor="middle" letter-spacing="1">
      ${cleanLabel}
    </text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Domain-tailored vector icons
const ICONS = {
  // 🛒 Shopping Cart (General Store / Supermarket)
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  // 👟 Footwear
  footwear: '<path d="M2 17h20v2H2zm1-5l2-5h7l2 5zm11-3h5l3 8H4"/>',
  // 👗 Garments & Apparel
  garments: '<path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  // 💊 Pharmacy / Medicine
  pharmacy: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
  // 💄 Cosmetics & Beauty
  cosmetics: '<path d="M9 3v8m-3 0h6l1 10H7L8 11zm1-8h4v8h-4z"/><circle cx="12" cy="7" r="1"/>',
  // 🧴 Perfume & Fragrances
  perfume: '<rect x="6" y="8" width="12" height="14" rx="3"/><path d="M9 8V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v3"/><circle cx="12" cy="15" r="2"/>',
  // 🍔 Restaurant & Fast Food
  restaurant: '<path d="M3 11h18a8 8 0 0 0-18 0zm0 4h18v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2zm0-2h18"/>',
  // 📦 Wholesale & FMCG / Box Default
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
};

// Offline Placeholders Cache
const PLACEHOLDER_CACHE = {
  GENERAL_STORE: createSvgDataUri('#0f766e', '#042f2e', ICONS.cart, 'SUPERMART'),
  FOOTWEAR: createSvgDataUri('#1d4ed8', '#0f172a', ICONS.footwear, 'FOOTWEAR'),
  GARMENTS: createSvgDataUri('#7c3aed', '#1e1b4b', ICONS.garments, 'GARMENTS'),
  PHARMACY: createSvgDataUri('#059669', '#064e3b', ICONS.pharmacy, 'PHARMACY'),
  COSMETICS: createSvgDataUri('#db2777', '#500724', ICONS.cosmetics, 'COSMETICS'),
  PERFUME: createSvgDataUri('#d97706', '#451a03', ICONS.perfume, 'PERFUME'),
  RESTAURANT_CAFE: createSvgDataUri('#ea580c', '#431407', ICONS.restaurant, 'RESTAURANT'),
  WHOLESALE: createSvgDataUri('#475569', '#0f172a', ICONS.box, 'WHOLESALE'),
  DEFAULT: createSvgDataUri('#334155', '#0f172a', ICONS.box, 'PRODUCT'),
};

/**
 * Returns an offline-safe inline SVG data URI tailored to the business category.
 * Requires 0 network requests and loads instantaneously.
 */
export const getOfflinePlaceholderImage = (categoryOrModule = '', title = '') => {
  const norm = String(categoryOrModule || title || '').toUpperCase();
  if (norm.includes('SHOE') || norm.includes('FOOTWEAR') || norm.includes('SNEAKER') || norm.includes('JOGGER') || norm.includes('CHAPPAL') || norm.includes('HEEL')) {
    return PLACEHOLDER_CACHE.FOOTWEAR;
  }
  if (norm.includes('CLOTH') || norm.includes('GARMENT') || norm.includes('SHIRT') || norm.includes('KURTA') || norm.includes('DRESS') || norm.includes('FABRIC')) {
    return PLACEHOLDER_CACHE.GARMENTS;
  }
  if (norm.includes('PHARMA') || norm.includes('MED') || norm.includes('TABLET') || norm.includes('SYRUP') || norm.includes('CAPSULE') || norm.includes('INJECTION')) {
    return PLACEHOLDER_CACHE.PHARMACY;
  }
  if (norm.includes('COSMETIC') || norm.includes('LIPSTICK') || norm.includes('CREAM') || norm.includes('LOTION') || norm.includes('MAKEUP') || norm.includes('BEAUTY')) {
    return PLACEHOLDER_CACHE.COSMETICS;
  }
  if (norm.includes('PERFUME') || norm.includes('ATTAR') || norm.includes('FRAGRANCE') || norm.includes('SCENT') || norm.includes('OUD')) {
    return PLACEHOLDER_CACHE.PERFUME;
  }
  if (norm.includes('BURGER') || norm.includes('PIZZA') || norm.includes('FOOD') || norm.includes('CAFE') || norm.includes('TEA') || norm.includes('COFFEE') || norm.includes('RESTAURANT')) {
    return PLACEHOLDER_CACHE.RESTAURANT_CAFE;
  }
  if (norm.includes('WHOLESALE') || norm.includes('CARTON') || norm.includes('BULK') || norm.includes('DISTRIB')) {
    return PLACEHOLDER_CACHE.WHOLESALE;
  }
  if (norm.includes('GROCERY') || norm.includes('KIRYANA') || norm.includes('OIL') || norm.includes('GHEE') || norm.includes('FLOUR') || norm.includes('RICE') || norm.includes('STORE')) {
    return PLACEHOLDER_CACHE.GENERAL_STORE;
  }
  return PLACEHOLDER_CACHE.DEFAULT;
};

/**
 * Universal offline-safe fallback image constant replacing external Unsplash URLs
 */
export const OFFLINE_FALLBACK_IMAGE = PLACEHOLDER_CACHE.DEFAULT;

/**
 * Safely resolves an image URL.
 * When browser is offline (navigator.onLine === false), returns the inline SVG data URI
 * to prevent the browser from attempting external HTTP requests that log net::ERR_INTERNET_DISCONNECTED.
 */
export const getSafeImageUrl = (imageUrl, categoryOrModule = '', title = '') => {
  const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;

  // If already an inline data URI (e.g. uploaded photo or offline SVG), it's safe both online and offline
  if (imageUrl && typeof imageUrl === 'string') {
    if (imageUrl.startsWith('data:image/')) return imageUrl;
    if (imageUrl.startsWith('blob:')) return imageUrl;
    if (imageUrl.startsWith('/')) return imageUrl; // Local public asset
  }

  // When offline, do NOT attempt to fetch external HTTP/HTTPS URLs (e.g. Unsplash)
  if (isOffline) {
    return getOfflinePlaceholderImage(categoryOrModule, title);
  }

  // When online, use the provided URL if valid, otherwise fallback to local SVG
  if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
    return imageUrl;
  }

  return getOfflinePlaceholderImage(categoryOrModule, title);
};

/**
 * Standard image onError handler that gracefully swaps to an inline SVG placeholder
 * without throwing additional network errors or looping.
 */
export const handleImageError = (event, categoryOrModule = '', title = '') => {
  if (!event || !event.currentTarget) return;
  event.currentTarget.onerror = null; // Prevent infinite error loops
  event.currentTarget.src = getOfflinePlaceholderImage(categoryOrModule, title);
};
