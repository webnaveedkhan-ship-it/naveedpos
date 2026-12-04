// Cloudflare Worker Edge Handler for NaveedPOS
// Handles full A-to-Z REST API fallbacks on /api/* across all 8 business modules and Super Admin

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept, Origin',
  'Content-Type': 'application/json',
};

const jsonResponse = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: CORS_HEADERS,
  });

const INDUSTRY_CATEGORIES = {
  GENERAL_STORE: ['Grocery & Staples', 'Beverages & Juices', 'Snacks & Biscuits', 'Dairy & Bakery', 'Household & Detergents', 'Spices & Condiments', 'Frozen & Fresh'],
  SUPERMARKET: ['Grocery & Staples', 'Beverages & Juices', 'Snacks & Biscuits', 'Dairy & Bakery', 'Household & Detergents', 'Spices & Condiments', 'Frozen & Fresh'],
  FOOTWEAR: ['Men Shoes', 'Ladies Footwear', 'Kids Shoes', 'Sneakers & Joggers', 'Peshawari Chappal & Sandals', 'Slippers', 'Socks & Care'],
  GARMENTS: ['Shirts', 'T-Shirts', 'Trousers & Jeans', 'Shalwar Kameez', 'Abayas & Shawls', 'Kids Wear', 'Winter & Jackets', 'Accessories'],
  PERFUME: ['Attar / Concentrated Oil', 'Eau de Parfum (EDP)', 'Body Mist / Deo', 'Oud & Bakhoor', 'Gift Sets', 'Bottles & Roll-ons'],
  COSMETICS: [
    'Makeup',
    'Skincare & Creams',
    'Soaps & Body Wash',
    'Hair Care & Shampoos',
    'Perfumes & Body Sprays',
    'Nail & Eye Cosmetics',
    'Packs, Cards & Kits',
    'General Cosmetics',
  ],
  RESTAURANT_CAFE: ['BBQ & Karahi', 'Fast Food & Burgers', 'Rice & Biryani', 'Drinks & Shakes', 'Tea & Coffee', 'Desserts', 'Deals'],
  PHARMACY: ['Tablets & Capsules', 'Syrups & Drops', 'Injections & Vials', 'Creams & Ointments', 'Sachets & Powders', 'Surgical & First Aid', 'Baby Care & Nutrition'],
  WHOLESALE: ['Bulk Grocery', 'Beverages & Cartons', 'FMCG & Cosmetics Bulk', 'Garments & Textile Bundles', 'General Wholesale'],
};

const EDGE_TENANTS = [
  {
    _id: 'tenant_1',
    name: 'Al-Madina Supermarket & Kiryana (Lahore)',
    storeName: 'Al-Madina Supermarket & Kiryana',
    businessType: 'GENERAL_STORE',
    slug: 'al-madina-lahore',
    ownerEmail: 'admin@naveedpos.com',
    ownerName: 'Tahir Mahmood',
    phone: '+92 300 1234567',
    city: 'Lahore',
    status: 'active',
    plan: 'standard',
    planLimits: { maxUsers: 5, maxProducts: 1500, dailyBills: 500, allowBarcodeGen: true, allowWhatsApp: true, allowBackupExport: true },
    subscriptionExpiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
    productsCount: 420,
    ordersCount: 1850,
    revenue: 950000,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_2',
    name: 'Khan Footwear & Shoe Mart (Karachi)',
    storeName: 'Khan Footwear & Shoe Mart',
    businessType: 'FOOTWEAR',
    slug: 'khan-mart-karachi',
    ownerEmail: 'khan@naveedpos.com',
    ownerName: 'Naveed Khan',
    phone: '+92 321 8889900',
    city: 'Karachi',
    status: 'active',
    plan: 'premium',
    planLimits: { maxUsers: 999, maxProducts: 99999, dailyBills: 99999, allowBarcodeGen: true, allowWhatsApp: true, allowBackupExport: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 650,
    ordersCount: 2200,
    revenue: 1400000,
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_3',
    name: 'Metro Garments & Boutique (Lahore)',
    storeName: 'Metro Garments & Boutique',
    businessType: 'GARMENTS',
    slug: 'metro-garments',
    ownerEmail: 'metro@naveedpos.com',
    ownerName: 'Farhan Ali',
    phone: '+92 333 4445566',
    city: 'Lahore',
    status: 'active',
    plan: 'standard',
    planLimits: { maxUsers: 5, maxProducts: 2500, dailyBills: 500, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 210,
    ordersCount: 490,
    revenue: 540000,
    createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_4',
    name: 'Rawalpindi Perfumery & Attar House',
    storeName: 'Rawalpindi Perfumery & Attar House',
    businessType: 'PERFUME',
    slug: 'rawalpindi-perfumes',
    ownerEmail: 'trial@naveedpos.com',
    ownerName: 'Hamza Malik',
    phone: '+92 334 5556677',
    city: 'Rawalpindi',
    status: 'trial',
    plan: 'trial',
    planLimits: { maxUsers: 3, maxProducts: 300, dailyBills: 100, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 14 * 86400000).toISOString(),
    productsCount: 110,
    ordersCount: 95,
    revenue: 120000,
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_5',
    name: 'Glamour Cosmetics & Beauty Lounge',
    storeName: 'Glamour Cosmetics & Beauty Lounge',
    businessType: 'COSMETICS',
    slug: 'glamour-cosmetics',
    ownerEmail: 'cosmetics@naveedpos.com',
    ownerName: 'Ayesha Khan',
    phone: '+92 322 9988776',
    city: 'Karachi',
    status: 'active',
    plan: 'pro',
    planLimits: { maxUsers: 5, maxProducts: 5000, dailyBills: 1000, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 185,
    ordersCount: 310,
    revenue: 420000,
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_restaurant_1',
    name: 'Lahori Shinwari Karahi & Cafe',
    storeName: 'Lahori Shinwari Karahi & Cafe',
    businessType: 'RESTAURANT_CAFE',
    slug: 'shinwari-karahi-cafe',
    ownerEmail: 'cafe@naveedpos.com',
    ownerName: 'Rashid Mahmood',
    phone: '+92 301 7778899',
    city: 'Lahore',
    status: 'active',
    plan: 'pro',
    planLimits: { maxUsers: 10, maxProducts: 2000, dailyBills: 2000, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 65,
    ordersCount: 940,
    revenue: 680000,
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_pharmacy_1',
    name: 'Al-Shifa Pharmacy & Medical Store',
    storeName: 'Al-Shifa Pharmacy & Medical Store',
    businessType: 'PHARMACY',
    slug: 'al-shifa-pharmacy',
    ownerEmail: 'pharmacy@naveedpos.com',
    ownerName: 'Dr. Tariq Mahmood',
    phone: '+92 300 4567890',
    city: 'Rawalpindi',
    status: 'active',
    plan: 'pro',
    planLimits: { maxUsers: 6, maxProducts: 10000, dailyBills: 2000, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 520,
    ordersCount: 1120,
    revenue: 820000,
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    _id: 'tenant_wholesale_1',
    name: 'Madina Wholesale & FMCG Distribution',
    storeName: 'Madina Wholesale & FMCG Distribution',
    businessType: 'WHOLESALE',
    slug: 'madina-wholesale-lahore',
    ownerEmail: 'wholesale@naveedpos.com',
    ownerName: 'Haji Farooq Ahmad',
    phone: '+92 300 8472910',
    city: 'Lahore',
    status: 'active',
    plan: 'pro',
    planLimits: { maxUsers: 10, maxProducts: 15000, dailyBills: 5000, allowBarcodeGen: true, allowWhatsApp: true },
    subscriptionExpiresAt: new Date(Date.now() + 180 * 86400000).toISOString(),
    productsCount: 380,
    ordersCount: 640,
    revenue: 2450000,
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
];

const EDGE_PRODUCTS = [
  { _id: 'prod_1', title: 'Super Basmati Rice 5kg Bag', sku: 'RICE-101', barcode: 'RICE-101', category: 'Groceries & Pantry', businessType: 'GENERAL_STORE', price: 1850, costPrice: 1600, stockQuantity: 45, lowStockAlert: 10, variants: [] },
  { _id: 'prod_2', title: 'Dalda Cooking Oil 1L Pouch', sku: 'OIL-102', barcode: 'OIL-102', category: 'Groceries & Pantry', businessType: 'GENERAL_STORE', price: 540, costPrice: 480, stockQuantity: 80, lowStockAlert: 15, variants: [] },
  { _id: 'prod_3', title: 'Tapal Danedar Tea 430g Box', sku: 'TEA-103', barcode: 'TEA-103', category: 'Beverages', businessType: 'GENERAL_STORE', price: 680, costPrice: 590, stockQuantity: 50, lowStockAlert: 10, variants: [] },
  { _id: 'fw_001', title: "Men's Handcrafted Leather Oxford Shoes", sku: 'OXF-401', barcode: 'OXF-401', category: "Men's Shoes", businessType: 'FOOTWEAR', price: 4500, costPrice: 3000, stockQuantity: 34, lowStockAlert: 6, variants: [{ size: '7', color: 'Black', sku: 'OXF-401-7-BLK', price: 4500, stockQuantity: 6 }, { size: '8', color: 'Black', sku: 'OXF-401-8-BLK', price: 4800, stockQuantity: 8 }, { size: '9', color: 'Black', sku: 'OXF-401-9-BLK', price: 5000, stockQuantity: 6 }, { size: '8', color: 'Brown', sku: 'OXF-401-8-BRN', price: 4900, stockQuantity: 6 }, { size: '9', color: 'Brown', sku: 'OXF-401-9-BRN', price: 5100, stockQuantity: 4 }, { size: '10', color: 'Tan', sku: 'OXF-401-10-TAN', price: 5400, stockQuantity: 4 }] },
  { _id: 'fw_002', title: 'Handcrafted Peshawari Chappal (Kaptaan)', sku: 'CHP-402', barcode: 'CHP-402', category: 'Sandals & Slippers', businessType: 'FOOTWEAR', price: 3800, costPrice: 2500, stockQuantity: 24, lowStockAlert: 5, variants: [{ size: '40', color: 'Mustard', sku: 'CHP-402-40', price: 3800, stockQuantity: 6 }, { size: '41', color: 'Mustard', sku: 'CHP-402-41', price: 4000, stockQuantity: 8 }, { size: '42', color: 'Black', sku: 'CHP-402-42', price: 4200, stockQuantity: 6 }, { size: '43', color: 'Brown', sku: 'CHP-402-43', price: 4500, stockQuantity: 4 }] },
  { _id: 'gar_001', title: 'Summer Lawn 3pc Luxury Stitched Suit', sku: 'LWN-501', barcode: 'LWN-501', category: "Women's Wear", businessType: 'GARMENTS', price: 4500, costPrice: 2800, stockQuantity: 36, lowStockAlert: 6, variants: [{ size: 'S', color: 'Mint Green', sku: 'LWN-501-S', price: 4500, stockQuantity: 8 }, { size: 'M', color: 'Mint Green', sku: 'LWN-501-M', price: 4500, stockQuantity: 14 }, { size: 'L', color: 'Mint Green', sku: 'LWN-501-L', price: 4500, stockQuantity: 14 }] },
  { _id: 'gar_002', title: 'Men Wash & Wear Shalwar Kameez', sku: 'MSK-502', barcode: 'MSK-502', category: "Men's Wear", businessType: 'GARMENTS', price: 3800, costPrice: 2400, stockQuantity: 28, lowStockAlert: 5, variants: [{ size: 'M', color: 'Off-White', sku: 'MSK-502-M', price: 3800, stockQuantity: 14 }, { size: 'L', color: 'Charcoal', sku: 'MSK-502-L', price: 3800, stockQuantity: 14 }] },
  { _id: 'prf_001', title: 'Royal Arabian Dehn Al Oud Al Layl', sku: 'OUD-101', barcode: 'OUD-101', category: 'Attar & Oils', businessType: 'PERFUME', price: 2400, costPrice: 1400, stockQuantity: 42, lowStockAlert: 6, variants: [{ size: '6ml (1/2 Tola)', color: 'Amber Oil', sku: 'OUD-101-6M', price: 1400, stockQuantity: 22 }, { size: '12ml (1 Tola)', color: 'Amber Oil', sku: 'OUD-101-12M', price: 2400, stockQuantity: 20 }] },
  { _id: 'prf_002', title: 'Bleu French Impression EDP Spray', sku: 'EDP-102', barcode: 'EDP-102', category: 'Perfumes (EDP/EDT)', businessType: 'PERFUME', price: 3200, costPrice: 1800, stockQuantity: 26, lowStockAlert: 5, variants: [{ size: '50ml Spray', color: 'Clear Glass', sku: 'EDP-102-50M', price: 3200, stockQuantity: 16 }, { size: '100ml Spray', color: 'Clear Glass', sku: 'EDP-102-100M', price: 5400, stockQuantity: 10 }] },
  { _id: 'cos_001', title: 'Velvet Matte Waterproof Liquid Lipstick', sku: 'LIP-201', barcode: 'LIP-201', category: 'Lipsticks & Glosses', businessType: 'COSMETICS', brand: 'Glamour Pro', price: 1850, costPrice: 950, stockQuantity: 48, lowStockAlert: 8, variants: [{ size: 'Shade 01', color: 'Nude Pink', sku: 'LIP-201-01', price: 1850, stockQuantity: 20 }, { size: 'Shade 04', color: 'Ruby Red', sku: 'LIP-201-04', price: 1850, stockQuantity: 28 }] },
  { _id: 'cos_002', title: 'HD Liquid Foundation SPF 25 (30ml)', sku: 'FND-202', barcode: 'FND-202', category: 'Makeup & Face', businessType: 'COSMETICS', brand: 'Maybelline FitMe', price: 2800, costPrice: 1600, stockQuantity: 32, lowStockAlert: 6, variants: [{ size: 'Ivory 01', color: 'Fair', sku: 'FND-202-01', price: 2800, stockQuantity: 16 }, { size: 'Beige 02', color: 'Medium', sku: 'FND-202-02', price: 2800, stockQuantity: 16 }] },
  { _id: 'res_001', title: 'Special Chicken Dum Biryani', sku: 'BRY-301', barcode: 'BRY-301', category: 'Rice & Biryani', businessType: 'RESTAURANT_CAFE', servingOptions: [{ name: 'Single Plate', price: 480 }, { name: 'Double Plate', price: 850 }], addons: [{ name: 'Zeera Raita', price: 80 }], price: 480, costPrice: 260, stockQuantity: 120, lowStockAlert: 10, variants: [] },
  { _id: 'res_002', title: 'Crispy Zinger Burger Combo', sku: 'BGR-302', barcode: 'BGR-302', category: 'Fast Food & Burgers', businessType: 'RESTAURANT_CAFE', servingOptions: [{ name: 'Regular Meal', price: 590 }, { name: 'Double Monster', price: 890 }], addons: [{ name: 'Extra Cheese', price: 100 }], price: 590, costPrice: 320, stockQuantity: 90, lowStockAlert: 10, variants: [] },
  { _id: 'phm_001', title: 'Panadol Extra Tablets 500mg', sku: 'PND-701', barcode: 'PND-701', category: 'Analgesics & Fever', businessType: 'PHARMACY', genericName: 'Paracetamol + Caffeine', formulaName: 'Paracetamol 500mg + Caffeine 65mg', strength: '500mg', batchNumber: 'B-901-PK', expiryDate: new Date(Date.now() + 360 * 86400000).toISOString(), stripsPerBox: 10, tabletsPerStrip: 10, boxPrice: 450, stripPrice: 48, loosePrice: 5, price: 450, costPrice: 370, stockQuantity: 85, lowStockAlert: 10, variants: [] },
  { _id: 'phm_002', title: 'Augmentin 625mg Tablets (6s)', sku: 'AUG-702', barcode: 'AUG-702', category: 'Antibiotics Rx', businessType: 'PHARMACY', genericName: 'Amoxicillin + Clavulanic Acid', formulaName: 'Amoxicillin + Clavulanate 625mg', strength: '625mg', batchNumber: 'AG-204', expiryDate: new Date(Date.now() + 270 * 86400000).toISOString(), stripsPerBox: 1, tabletsPerStrip: 6, boxPrice: 360, stripPrice: 360, loosePrice: 65, price: 360, costPrice: 295, stockQuantity: 42, lowStockAlert: 8, variants: [] },
  { _id: 'whl_001', title: 'Tapal Danedar Master Carton (24 x 900g)', sku: 'CRT-TEA-900', barcode: 'CRT-TEA-900', category: 'FMCG Beverages', businessType: 'WHOLESALE', piecesPerCarton: 24, wholesalePrice: 33600, wholesalePiecePrice: 1440, retailPrice: 1540, price: 33600, costPrice: 30800, stockQuantity: 45, lowStockAlert: 8, variants: [] },
  { _id: 'whl_002', title: 'Dalda Cooking Oil Master Box (4 x 5L Tins)', sku: 'CRT-OIL-5L', barcode: 'CRT-OIL-5L', category: 'Edible Oils Bulk', businessType: 'WHOLESALE', piecesPerCarton: 4, wholesalePrice: 10200, wholesalePiecePrice: 2600, retailPrice: 2750, price: 10200, costPrice: 9400, stockQuantity: 38, lowStockAlert: 6, variants: [] },
];

const DEFAULT_SETTINGS = {
  jazzCashName: 'JazzCash Wallet',
  jazzCashNumber: '0300-1234567',
  jazzCashTitle: 'Naveed Khan',
  jazzCashIban: '',
  easyPaisaName: 'EasyPaisa Wallet',
  easyPaisaNumber: '0345-7654321',
  easyPaisaTitle: 'Naveed Khan',
  easyPaisaIban: '',
  bankName: 'Meezan Bank Limited',
  bankAccountTitle: 'Naveed Khan',
  bankAccountNumber: '02010108976543',
  bankIban: 'PK64MEZN0002010108976543',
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

let EDGE_SETTINGS = { ...DEFAULT_SETTINGS };

const EDGE_DEMO_ALIAS_MAP = {
  admin: 'admin@naveedpos.com',
  store: 'admin@naveedpos.com',
  'store@naveedpos.com': 'admin@naveedpos.com',
  'admin@naveedpos.com': 'admin@naveedpos.com',
  tahir: 'admin@naveedpos.com',
  khan: 'khan@naveedpos.com',
  'khan@naveedpos.com': 'khan@naveedpos.com',
  metro: 'metro@naveedpos.com',
  'metro@naveedpos.com': 'metro@naveedpos.com',
  trial: 'trial@naveedpos.com',
  'trial@naveedpos.com': 'trial@naveedpos.com',
  cosmetics: 'cosmetics@naveedpos.com',
  'cosmetics@naveedpos.com': 'cosmetics@naveedpos.com',
  cafe: 'cafe@naveedpos.com',
  restaurant: 'cafe@naveedpos.com',
  'cafe@naveedpos.com': 'cafe@naveedpos.com',
  'restaurant@naveedpos.com': 'cafe@naveedpos.com',
  pharmacy: 'pharmacy@naveedpos.com',
  'pharmacy@naveedpos.com': 'pharmacy@naveedpos.com',
  wholesale: 'wholesale@naveedpos.com',
  'wholesale@naveedpos.com': 'wholesale@naveedpos.com',
};

const EDGE_DEMO_EMAILS = new Set(Object.values(EDGE_DEMO_ALIAS_MAP));

function parseEdgeList(raw = '') {
  return String(raw || '')
    .split(/[\s,;]+/)
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
}

function evaluateEdgeLogin(email, tenant, settings) {
  const cleanEmail = String(email || '').toLowerCase().trim();
  const isMaster =
    cleanEmail === 'web.naveedkhan@gmail.com' ||
    cleanEmail === 'naveed@naveedpos.com';
  if (isMaster) return { allowed: true, isMaster: true };

  if (settings.allowDemoAccounts === false && EDGE_DEMO_EMAILS.has(cleanEmail)) {
    return {
      allowed: false,
      status: 403,
      code: 'DEMO_DISABLED',
      message: 'Demo accounts are disabled by Super Admin. Please sign in with an approved store email.',
    };
  }

  if (!tenant) {
    return {
      allowed: false,
      status: 401,
      code: 'UNAUTHORIZED_ACCESS',
      message: 'This email/account is not authorized for sign-in. Contact Super Admin for access.',
    };
  }

  if (tenant.status === 'suspended') {
    return {
      allowed: false,
      status: 403,
      code: 'SUBSCRIPTION_LOCKED',
      message: 'Access Suspended: This retail store has been suspended by the platform administrator (Naveed).',
    };
  }

  if (tenant.status === 'pending' || tenant.isApproved === false || tenant.accessAllowed === false) {
    return {
      allowed: false,
      status: 403,
      code: 'UNAUTHORIZED_ACCESS',
      message: 'This email/account is not authorized for sign-in. Contact Super Admin for access.',
    };
  }

  const allowedEmails = parseEdgeList(settings.allowedLoginEmails);
  const allowedDomains = parseEdgeList(settings.allowedLoginDomains);
  const domain = cleanEmail.includes('@') ? cleanEmail.split('@')[1] : '';
  const matchesAllowlist =
    allowedEmails.includes(cleanEmail) || Boolean(domain && allowedDomains.includes(domain));

  if (settings.enforceEmailAllowlist && !matchesAllowlist) {
    return {
      allowed: false,
      status: 403,
      code: 'UNAUTHORIZED_ACCESS',
      message: 'This email/account is not authorized for sign-in. Contact Super Admin for access.',
    };
  }

  if (settings.restrictLoginToApproved) {
    const approved = tenant.isApproved === true && tenant.accessAllowed === true;
    if (!approved && !matchesAllowlist) {
      return {
        allowed: false,
        status: 403,
        code: 'UNAUTHORIZED_ACCESS',
        message: 'This email/account is not authorized for sign-in. Contact Super Admin for access.',
      };
    }
  }

  return { allowed: true, isMaster: false };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname.startsWith('/api')) {
      return handleApi(request, url);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('NaveedPOS Edge Server', { status: 200 });
  },
};

function resolveStoreTenant(rawId) {
  const cleanId = String(rawId || '').trim().toLowerCase();
  if (!cleanId) return null;
  const resolvedEmail = EDGE_DEMO_ALIAS_MAP[cleanId] || cleanId;
  return EDGE_TENANTS.find((t) => String(t.ownerEmail || '').toLowerCase().trim() === resolvedEmail) || null;
}

async function handleApi(request, url) {
  const path = url.pathname.replace(/^\/api/, '');

  if (path === '/health' || path === '') {
    return jsonResponse({ status: 'ok', uptime: 1000, timestamp: Date.now(), platform: 'Cloudflare Edge Worker' });
  }

  // Auth: Login
  if (path === '/auth/login' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const rawId = (body.email || body.identifier || body.phone || '').trim().toLowerCase();
    const rawPass = String(body.password || '').trim();
    if (!rawId || !rawPass) {
      return jsonResponse({ success: false, message: 'Please provide both email and password.' }, 400);
    }

    const isSuperAdmin =
      rawId === 'web.naveedkhan@gmail.com' ||
      rawId === 'naveed@naveedpos.com' ||
      rawId === 'superadmin@naveedpos.com' ||
      rawId === 'superadmin';

    if (isSuperAdmin) {
      const validMasterPasswords = ['Naveed@POS2026!', 'NaveedAdmin2026', 'admin123'];
      if (!validMasterPasswords.includes(rawPass)) {
        return jsonResponse({ success: false, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' }, 401);
      }
      return jsonResponse({
        success: true,
        token: `jwt-superadmin-${Date.now()}`,
        user: {
          id: 'usr_super_1',
          _id: 'usr_super_1',
          name: 'Naveed Khan (Platform Master)',
          email: 'web.naveedkhan@gmail.com',
          role: 'SUPER_ADMIN',
          tenantId: null,
          tenantName: 'Platform Control Plane',
          tenantPlan: 'premium',
          planLimits: { maxUsers: 999, maxProducts: 99999, dailyBills: 99999 },
          status: 'active',
          phone: '+92 300 0000000',
        },
        tenant: null,
      });
    }

    const tenant = resolveStoreTenant(rawId);
    if (!tenant) {
      return jsonResponse(
        {
          success: false,
          code: 'UNAUTHORIZED_ACCESS',
          message: 'This email/account is not authorized for sign-in. Contact Super Admin for access.',
        },
        401
      );
    }

    const validDemoPasswords = ['admin123', 'Naveed@POS2026!', 'password', '123456'];
    if (!validDemoPasswords.includes(rawPass)) {
      return jsonResponse({ success: false, code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' }, 401);
    }

    const decision = evaluateEdgeLogin(tenant.ownerEmail, tenant, EDGE_SETTINGS);
    if (!decision.allowed) {
      return jsonResponse(
        {
          success: false,
          code: decision.code,
          message: decision.message,
        },
        decision.status || 403
      );
    }

    return jsonResponse({
      success: true,
      token: `jwt-edge-${tenant._id}-${Date.now()}`,
      user: {
        id: `usr_${tenant._id}`,
        _id: `usr_${tenant._id}`,
        name: tenant.ownerName,
        email: tenant.ownerEmail,
        role: 'STORE_OWNER',
        tenantId: tenant._id,
        tenantName: tenant.name,
        businessType: tenant.businessType,
        tenantPlan: tenant.plan,
        planLimits: tenant.planLimits,
        status: tenant.status,
        phone: tenant.phone,
      },
      tenant,
    });
  }

  if (path === '/auth/verify-otp' && request.method === 'POST') {
    return jsonResponse({
      success: true,
      token: `jwt-superadmin-${Date.now()}`,
      user: {
        id: 'usr_super_1',
        _id: 'usr_super_1',
        name: 'Naveed Khan (Platform Master)',
        email: 'web.naveedkhan@gmail.com',
        role: 'SUPER_ADMIN',
        tenantId: null,
        tenantName: 'Platform Control Plane',
        tenantPlan: 'premium',
        status: 'active',
      },
    });
  }

  if (path === '/auth/me') {
    const authHeader = (request.headers.get('Authorization') || '').toLowerCase();
    if (authHeader.includes('superadmin')) {
      return jsonResponse({
        success: true,
        user: {
          id: 'usr_super_1',
          _id: 'usr_super_1',
          name: 'Naveed Khan (Platform Master)',
          email: 'web.naveedkhan@gmail.com',
          role: 'SUPER_ADMIN',
          tenantId: null,
          tenantName: 'Platform Control Plane',
          tenantPlan: 'premium',
          status: 'active',
        },
      });
    }
    const tenant = EDGE_TENANTS[0];
    return jsonResponse({
      success: true,
      user: {
        id: `usr_${tenant._id}`,
        _id: `usr_${tenant._id}`,
        name: tenant.ownerName,
        email: tenant.ownerEmail,
        role: 'STORE_OWNER',
        tenantId: tenant._id,
        tenantName: tenant.name,
        businessType: tenant.businessType,
        tenantPlan: tenant.plan,
        status: tenant.status,
      },
    });
  }

  if (path.startsWith('/auth/impersonate/')) {
    const targetTenantId = path.replace('/auth/impersonate/', '');
    const tenant = EDGE_TENANTS.find((t) => t._id === targetTenantId) || EDGE_TENANTS[0];
    return jsonResponse({
      success: true,
      token: `jwt-impersonation-${tenant._id}-${Date.now()}`,
      user: {
        id: `usr_imp_${tenant._id}`,
        _id: `usr_imp_${tenant._id}`,
        name: `${tenant.ownerName} (Impersonated)`,
        email: tenant.ownerEmail,
        role: 'STORE_OWNER',
        tenantId: tenant._id,
        tenantName: tenant.name,
        businessType: tenant.businessType,
        tenantPlan: tenant.plan,
        status: 'active',
        isImpersonated: true,
      },
    });
  }

  if (path === '/auth/register-trial' && request.method === 'POST') {
    const data = await request.json().catch(() => ({}));
    if (EDGE_SETTINGS.allowPublicSignup === false) {
      return jsonResponse(
        {
          success: false,
          code: 'SIGNUP_DISABLED',
          message: 'Public store registration is currently disabled by Super Admin.',
        },
        403
      );
    }

    const cleanEmail = String(data.email || '').trim().toLowerCase();
    const allowedEmails = parseEdgeList(EDGE_SETTINGS.allowedLoginEmails);
    const allowedDomains = parseEdgeList(EDGE_SETTINGS.allowedLoginDomains);
    const domain = cleanEmail.includes('@') ? cleanEmail.split('@')[1] : '';
    const isAllowlisted =
      allowedEmails.includes(cleanEmail) || Boolean(domain && allowedDomains.includes(domain));

    if (EDGE_SETTINGS.enforceEmailAllowlist && !isAllowlisted) {
      return jsonResponse(
        {
          success: false,
          code: 'UNAUTHORIZED_ACCESS',
          message: 'This email/domain is not authorized for sign-in. Contact Super Admin for access.',
        },
        403
      );
    }

    const requiresApproval = Boolean(EDGE_SETTINGS.restrictLoginToApproved && !isAllowlisted);
    const newTenant = {
      _id: `tenant_${Date.now()}`,
      name: data.shopName || 'Retail Store',
      storeName: data.shopName || 'Retail Store',
      ownerEmail: cleanEmail || 'owner@store.naveedpos.com',
      ownerName: data.ownerName || `${data.shopName || 'Retail Store'} Owner`,
      businessType: (data.businessType || 'GENERAL_STORE').toUpperCase(),
      status: requiresApproval ? 'pending' : 'trial',
      isApproved: !requiresApproval,
      accessAllowed: !requiresApproval,
      plan: 'trial',
      taxRate: 0,
    };
    EDGE_TENANTS.unshift(newTenant);

    if (requiresApproval) {
      return jsonResponse(
        {
          success: true,
          pendingApproval: true,
          message: 'Your store registration has been submitted and is awaiting Super Admin approval before sign-in.',
          tenant: newTenant,
        },
        201
      );
    }

    return jsonResponse({
      success: true,
      token: `jwt-trial-${Date.now()}`,
      user: {
        id: `usr_${Date.now()}`,
        _id: `usr_${Date.now()}`,
        name: newTenant.ownerName,
        email: newTenant.ownerEmail,
        role: 'STORE_OWNER',
        tenantId: newTenant._id,
        tenantName: newTenant.name,
        businessType: newTenant.businessType,
        tenantPlan: 'trial',
        status: 'active',
      },
      tenant: newTenant,
    });
  }

  // Products & Categories (Scoped to active businessType across all 8 modules)
  if (path === '/products/meta/categories') {
    const bType = (url.searchParams.get('businessType') || 'GENERAL_STORE').toUpperCase();
    return jsonResponse({
      success: true,
      businessType: bType,
      categories: INDUSTRY_CATEGORIES[bType] || INDUSTRY_CATEGORIES.GENERAL_STORE,
    });
  }

  if (path === '/products/low-stock') {
    const bType = (url.searchParams.get('businessType') || '').toUpperCase();
    const normReq = ['SUPERMARKET', 'KIRYANA', 'GROCERY'].includes(bType) ? 'GENERAL_STORE' : bType;
    const list = EDGE_PRODUCTS.filter((p) => !normReq || p.businessType === normReq).filter(
      (p) => Number(p.stockQuantity) <= Number(p.lowStockAlert || 10)
    );
    return jsonResponse({ success: true, products: list, items: list });
  }

  if (path === '/products/seed-dummy' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const bType = (body.businessType || 'GENERAL_STORE').toUpperCase();
    const normReq = ['SUPERMARKET', 'KIRYANA', 'GROCERY'].includes(bType) ? 'GENERAL_STORE' : bType;
    const matched = EDGE_PRODUCTS.filter((p) => p.businessType === normReq);
    return jsonResponse({ success: true, message: `Demo ${bType} products loaded`, products: matched.length ? matched : EDGE_PRODUCTS });
  }

  if (path === '/products' && request.method === 'GET') {
    const bType = (url.searchParams.get('businessType') || '').toUpperCase();
    const q = (url.searchParams.get('search') || '').toLowerCase();
    const cat = url.searchParams.get('category') || 'all';
    const normReq = ['SUPERMARKET', 'KIRYANA', 'GROCERY'].includes(bType) ? 'GENERAL_STORE' : bType;
    let list = EDGE_PRODUCTS.filter((p) => !normReq || normReq === 'ALL' || p.businessType === normReq);
    if (cat && cat !== 'all' && cat !== 'All') list = list.filter((p) => p.category === cat);
    if (q) list = list.filter((p) => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.genericName || '').toLowerCase().includes(q));
    return jsonResponse({ success: true, products: list, totalProducts: list.length, page: 1, totalPages: 1 });
  }

  // Tenant Billing & Payment Accounts
  if (path === '/tenants/payment-accounts') {
    return jsonResponse({ success: true, paymentAccounts: DEFAULT_SETTINGS });
  }

  if (path === '/tenants/billing') {
    const tenant = EDGE_TENANTS[0];
    return jsonResponse({
      success: true,
      billing: {
        storeName: tenant.name,
        slug: tenant.slug,
        ownerEmail: tenant.ownerEmail,
        status: tenant.status,
        plan: tenant.plan,
        planLimits: tenant.planLimits,
        usage: { productsCount: EDGE_PRODUCTS.length, khataCustomersCount: 3 },
        businessType: tenant.businessType,
        subscriptionExpiresAt: tenant.subscriptionExpiresAt,
        daysRemaining: 180,
        isExpired: false,
        payments: [],
        paymentAccounts: DEFAULT_SETTINGS,
      },
    });
  }

  // Super Admin Metrics, Tenants, Payments (Empty Real State), & Settings
  if (path === '/super-admin/metrics' || path === '/super-admin/stats') {
    const total = EDGE_TENANTS.length;
    const trial = EDGE_TENANTS.filter((t) => t.status === 'trial').length;
    const activePaid = total - trial;
    return jsonResponse({
      success: true,
      metrics: {
        totalStoresCount: total,
        totalTenants: total,
        totalStores: total,
        stores: { total, activePaid, trial, expired: 0, suspended: 0 },
        subscribersBreakdown: { basic: 0, standard: 2, premium: 5 },
        mrr: 34200,
        mrrFormatted: 'Rs. 34,200',
        gmv: 6980000,
        gmvFormatted: 'Rs. 6,980,000',
        totalBillsIssued: 7645,
        pendingPaymentsCount: 0,
      },
    });
  }

  if (path === '/super-admin/tenants' && request.method === 'GET') {
    return jsonResponse({ success: true, tenants: EDGE_TENANTS, total: EDGE_TENANTS.length });
  }

  if (path.match(/^\/super-admin\/tenants\/[^/]+\/approval$/) && (request.method === 'PUT' || request.method === 'PATCH')) {
    const tenantId = path.split('/')[3];
    const body = await request.json().catch(() => ({}));
    const tenant = EDGE_TENANTS.find((t) => t._id === tenantId);
    if (!tenant) {
      return jsonResponse({ success: false, message: 'Store tenant not found' }, 404);
    }
    const approved = body.isApproved !== undefined ? Boolean(body.isApproved) : Boolean(body.accessAllowed);
    tenant.isApproved = approved;
    tenant.accessAllowed = approved;
    if (approved && tenant.status === 'pending') {
      tenant.status = 'trial';
    }
    return jsonResponse({
      success: true,
      message: approved ? `Sign-in access approved for "${tenant.name}".` : `Sign-in access revoked for "${tenant.name}".`,
      tenant,
    });
  }

  if (path === '/super-admin/payments' && request.method === 'GET') {
    return jsonResponse({ success: true, count: 0, payments: [] });
  }

  if (path === '/super-admin/settings') {
    if (request.method === 'PUT') {
      const body = await request.json().catch(() => ({}));
      EDGE_SETTINGS = { ...DEFAULT_SETTINGS, ...EDGE_SETTINGS, ...body };
      return jsonResponse({ success: true, message: 'Platform configuration saved.', settings: EDGE_SETTINGS });
    }
    return jsonResponse({ success: true, settings: EDGE_SETTINGS });
  }

  if (path === '/reports/dashboard-metrics' || path === '/analytics/dashboard') {
    return jsonResponse({
      success: true,
      summary: {
        totalRevenue: 284500,
        totalSales: 284500,
        todaySales: 284500,
        cashSales: 185000,
        udharGiven: 24500,
        totalOrders: 142,
        netProfit: 86200,
        profitMargin: 30.3,
        lowStockCount: 2,
        revenueGrowthPercent: 12.5,
        totalMarketDebt: 14000,
      },
      paymentBreakdown: [
        { method: 'CASH', total: 185000, count: 98, percentage: 65 },
        { method: 'JAZZCASH', total: 54000, count: 26, percentage: 19 },
        { method: 'EASYPAISA', total: 32000, count: 14, percentage: 11 },
        { method: 'CARD', total: 13500, count: 4, percentage: 5 },
      ],
      timeseries: [
        { time: '09:00', sales: 12000, orders: 6 },
        { time: '12:00', sales: 45000, orders: 22 },
        { time: '15:00', sales: 78000, orders: 38 },
        { time: '18:00', sales: 142000, orders: 65 },
        { time: '21:00', sales: 284500, orders: 142 },
      ],
      topSellingProducts: [],
      lowStockProducts: [],
      recentOrders: [],
      periodLabel: 'Today',
    });
  }

  return jsonResponse({ success: true, message: 'NaveedPOS Edge Ready', timestamp: Date.now() });
}
