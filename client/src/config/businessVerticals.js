/**
 * Centralized 8-Vertical Retail & Hospitality Product Configuration
 * Single source of truth for Add/Edit Product forms, Categories, Units, and Labels.
 */

export const normalizeBusinessType = (rawType) => {
  const t = (rawType || 'GENERAL_STORE').toString().trim().toUpperCase();
  if (t === 'FOOTWEAR' || t === 'SHOES') return 'FOOTWEAR';
  if (t === 'GARMENTS' || t === 'CLOTHING' || t === 'APPAREL') return 'GARMENTS';
  if (t === 'PERFUME' || t === 'FRAGRANCE' || t === 'ATTAR') return 'PERFUME';
  if (t === 'COSMETICS' || t === 'BEAUTY' || t === 'MAKEUP') return 'COSMETICS';
  if (t === 'RESTAURANT_CAFE' || t === 'RESTAURANT' || t === 'CAFE' || t === 'FOOD') return 'RESTAURANT_CAFE';
  if (t === 'PHARMACY' || t === 'MEDICAL' || t === 'MEDICINE' || t === 'CHEMIST') return 'PHARMACY';
  if (t === 'WHOLESALE' || t === 'DISTRIBUTION' || t === 'BULK' || t === 'B2B') return 'WHOLESALE';
  if (t === 'SUPERMARKET' || t === 'KIRYANA' || t === 'GENERAL_STORE') return 'SUPERMARKET';
  return 'SUPERMARKET';
};

export const COSMETICS_CATEGORY_OPTIONS = [
  'Makeup',
  'Skincare & Creams',
  'Soaps & Body Wash',
  'Hair Care & Shampoos',
  'Perfumes & Body Sprays',
  'Nail & Eye Cosmetics',
  'Packs, Cards & Kits',
  'General Cosmetics',
];

export const COSMETICS_UNIT_OPTIONS = [
  { value: 'piece', label: 'Piece (پیس)' },
  { value: 'pack', label: 'Pack / Pouch (پیک)' },
  { value: 'card', label: 'Card / Strip (کارڈ / پتہ)' },
  { value: 'box', label: 'Box / Dozen (ڈبہ / درجن)' },
  { value: 'bottle', label: 'Bottle / Tube (بوتل / ٹیوب)' },
  { value: 'set', label: 'Set / Kit (سیٹ / کِٹ)' },
];

export const COSMETICS_TITLE_PLACEHOLDER =
  'e.g. Dove Beauty Soap 135g, Miss Rose Lipstick, Ponds Face Wash 100ml';

export const VERTICAL_CONFIGS = {
  COSMETICS: {
    id: 'COSMETICS',
    label: 'Cosmetics & Beauty Care',
    icon: '💄',
    prefix: 'CSM',
    defaultCat: 'Makeup',
    defaultUnit: 'piece',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Product Title (پروڈکٹ کا نام) *',
    titlePlaceholder: COSMETICS_TITLE_PLACEHOLDER,
    priceLabel: 'Default Selling Price Rs. (اختیاری)',
    categories: COSMETICS_CATEGORY_OPTIONS,
    units: COSMETICS_UNIT_OPTIONS,
  },
  GARMENTS: {
    id: 'GARMENTS',
    label: 'Garments & Fashion Boutique',
    icon: '👕',
    prefix: 'GRM',
    defaultCat: 'Shalwar Kameez',
    defaultUnit: 'piece',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Apparel / Garment Title *',
    titlePlaceholder: 'e.g. 3pc Stitched Lawn Suit, Slim Fit Polo Shirt, Kids Kurta',
    priceLabel: 'Default Selling Price Rs. (اختیاری)',
    categories: [
      'Shirts',
      'T-Shirts',
      'Trousers & Jeans',
      'Shalwar Kameez',
      'Abayas & Shawls',
      'Kids Wear',
      'Winter & Jackets',
      'Accessories',
    ],
    units: [
      { value: 'piece', label: 'Piece (پیس)' },
      { value: 'set', label: 'Suit / Set (سوٹ / سیٹ)' },
      { value: 'pack', label: 'Pack / Bundle (پیک / بنڈل)' },
    ],
  },
  FOOTWEAR: {
    id: 'FOOTWEAR',
    label: 'Footwear & Shoes Mart',
    icon: '👟',
    prefix: 'SHO',
    defaultCat: 'Men Shoes',
    defaultUnit: 'pair',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Shoe Model / Article Name *',
    titlePlaceholder: 'e.g. Leather Oxford Shoes, Peshawari Chappal, Air Jogger',
    priceLabel: 'Default Selling Price Rs. (اختیاری)',
    categories: [
      'Men Shoes',
      'Ladies Footwear',
      'Kids Shoes',
      'Sneakers & Joggers',
      'Peshawari Chappal & Sandals',
      'Slippers',
      'Socks & Care',
    ],
    units: [
      { value: 'pair', label: 'Pair (جوڑا)' },
      { value: 'box', label: 'Box (ڈبہ)' },
      { value: 'carton', label: 'Carton (کارٹن)' },
    ],
  },
  SUPERMARKET: {
    id: 'SUPERMARKET',
    label: 'Supermarket & Kiryana Store',
    icon: '🛒',
    prefix: 'GRO',
    defaultCat: 'Grocery & Staples',
    defaultUnit: 'piece',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Product Title (پروڈکٹ کا نام) *',
    titlePlaceholder: 'e.g. Tapal Danedar Tea 900g, Basmati Rice 5kg, Olpers Milk 1L',
    priceLabel: 'Selling Price Rs. (فروخت قیمت) *',
    categories: [
      'Grocery & Staples',
      'Beverages & Juices',
      'Snacks & Biscuits',
      'Dairy & Bakery',
      'Household & Detergents',
      'Spices & Condiments',
      'Frozen & Fresh',
    ],
    units: [
      { value: 'piece', label: 'Piece (پیس)' },
      { value: 'pack', label: 'Pack (پیک)' },
      { value: 'carton', label: 'Carton / Case (کارٹن)' },
      { value: 'kg', label: 'Kg (کلوگرام)' },
      { value: 'gram', label: 'Gram (گرام)' },
      { value: 'liter', label: 'Liter (لیٹر)' },
    ],
  },
  PERFUME: {
    id: 'PERFUME',
    label: 'Perfumery & Attar Studio',
    icon: '🧪',
    prefix: 'PRF',
    defaultCat: 'Attar / Concentrated Oil',
    defaultUnit: 'bottle',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Perfume / Attar Title *',
    titlePlaceholder: 'e.g. Oudh Al-Mubarak Concentrated Attar, Janan EDP 100ml',
    priceLabel: 'Default Selling Price Rs. (اختیاری)',
    categories: [
      'Attar / Concentrated Oil',
      'Eau de Parfum (EDP)',
      'Body Mist / Deo',
      'Oud & Bakhoor',
      'Gift Sets',
      'Bottles & Roll-ons',
    ],
    units: [
      { value: 'bottle', label: 'Bottle (بوتل)' },
      { value: 'ml', label: 'ml (ملی لیٹر)' },
      { value: 'tola', label: 'Tola (3ml / 6ml / 12ml)' },
      { value: 'box', label: 'Box / Set (باکس / سیٹ)' },
    ],
  },
  PHARMACY: {
    id: 'PHARMACY',
    label: 'Pharmacy & Medical Store',
    icon: '💊',
    prefix: 'MED',
    defaultCat: 'Tablets & Capsules',
    defaultUnit: 'box',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Medicine Trade Name (دوائی کا نام) *',
    titlePlaceholder: 'e.g. Panadol 500mg Tablets, Augmentin 625mg, Brufen Syrup',
    priceLabel: 'Box / Unit Selling Price Rs. (ڈبہ ریٹ) *',
    categories: [
      'Tablets & Capsules',
      'Syrups & Drops',
      'Injections & Vials',
      'Creams & Ointments',
      'Sachets & Powders',
      'Surgical & First Aid',
      'Baby Care & Nutrition',
    ],
    units: [
      { value: 'box', label: 'Box / Pack (ڈبی)' },
      { value: 'strip', label: 'Strip (پتہ)' },
      { value: 'bottle', label: 'Bottle (بوتل)' },
      { value: 'sachet', label: 'Sachet (ساشے)' },
      { value: 'tube', label: 'Tube / Vial (ٹیوب / وائل)' },
      { value: 'piece', label: 'Piece (عدد)' },
    ],
  },
  WHOLESALE: {
    id: 'WHOLESALE',
    label: 'Wholesale & B2B Distribution',
    icon: '📦',
    prefix: 'WHL',
    defaultCat: 'Bulk Grocery',
    defaultUnit: 'carton',
    stockLabel: 'Opening Stock',
    totalStockLabel: 'Total Stock Quantity',
    titleLabel: 'Wholesale Item / Master Pack Title *',
    titlePlaceholder: 'e.g. Dalda Oil Master Carton (12x1L), Ariel 2kg Case',
    priceLabel: 'Piece Standard Rate Rs. *',
    categories: [
      'Bulk Grocery',
      'Beverages & Cartons',
      'FMCG & Cosmetics Bulk',
      'Garments & Textile Bundles',
      'General Wholesale',
    ],
    units: [
      { value: 'carton', label: 'Carton (کارٹن)' },
      { value: 'bale', label: 'Bale / Bora (بوری)' },
      { value: 'dozen', label: 'Dozen (درجن)' },
      { value: 'bundle', label: 'Bundle / Pack (بنڈل)' },
      { value: 'box', label: 'Box (باکس)' },
    ],
  },
  RESTAURANT_CAFE: {
    id: 'RESTAURANT_CAFE',
    label: 'Restaurant & Cafe',
    icon: '🍔',
    prefix: 'FOD',
    defaultCat: 'BBQ & Karahi',
    defaultUnit: 'portion',
    stockLabel: 'Daily Portion Limit',
    totalStockLabel: 'Daily Portion Limit',
    titleLabel: 'Dish / Menu Item Title *',
    titlePlaceholder: 'e.g. Chicken Tikka Karahi, Zinger Burger, Special Chai',
    priceLabel: 'Base Menu Price Rs. (اختیاری)',
    categories: [
      'BBQ & Karahi',
      'Fast Food & Burgers',
      'Rice & Biryani',
      'Drinks & Shakes',
      'Tea & Coffee',
      'Desserts',
      'Deals',
    ],
    units: [
      { value: 'portion', label: 'Portion / Plate (پلیٹ)' },
      { value: 'piece', label: 'Piece / Single Item' },
      { value: 'pack', label: 'Deal / Platter (ڈیل)' },
      { value: 'bottle', label: 'Drink / Cup / Glass' },
    ],
  },
};

export const getVerticalConfig = (businessType) => {
  const norm = normalizeBusinessType(businessType);
  return VERTICAL_CONFIGS[norm] || VERTICAL_CONFIGS.SUPERMARKET;
};

export const generateVerticalSku = (businessType) => {
  const cfg = getVerticalConfig(businessType);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${cfg.prefix}-${rand}`;
};

export const getUnitLabel = (businessType, unitVal) => {
  const cfg = getVerticalConfig(businessType);
  const hit = cfg.units.find((u) => u.value === unitVal);
  return hit?.label || unitVal || cfg.defaultUnit || 'piece';
};
