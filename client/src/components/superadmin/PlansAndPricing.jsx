import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  Save,
  Check,
  Layers,
  ArrowRight,
  Loader2,
  Plus,
  Sliders,
  ToggleLeft,
  ToggleRight,
  X,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import { superAdminService } from '../../services/api';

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

/**
 * Normalizes plan objects from backend, localStorage, or seed data so missing
 * or differently-named properties (price, yearlyPrice, limits, etc.) are safely guaranteed.
 */
export const normalizePlan = (rawPlan = {}) => {
  if (!rawPlan || typeof rawPlan !== 'object') {
    return {
      id: `custom_${Math.random().toString(36).substring(2, 7)}`,
      name: 'Custom Tier',
      urdu: '',
      badge: 'Tier',
      monthlyPrice: 0,
      annualPrice: 0,
      yearlyPrice: 0,
      price: 0,
      maxProducts: 500,
      dailyBills: 200,
      maxUsers: 2,
      maxBranches: 1,
      activeSubscribers: 0,
      isActive: true,
      limits: { maxProducts: 500, dailyBills: 200, maxUsers: 2, maxBranches: 1 },
      features: [],
      description: 'Specialized business POS subscription tier.',
      color: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/40 text-indigo-400',
      buttonColor: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    };
  }

  const limits = rawPlan.limits && typeof rawPlan.limits === 'object' ? rawPlan.limits : {};

  // Resolve prices safely
  const rawMonthly = rawPlan.monthlyPrice ?? rawPlan.price ?? rawPlan.cost;
  const monthlyPrice = Number(rawMonthly ?? 0);

  const rawAnnual = rawPlan.annualPrice ?? rawPlan.yearlyPrice;
  const annualPrice = rawAnnual !== undefined && rawAnnual !== null
    ? Number(rawAnnual)
    : (monthlyPrice > 0 ? monthlyPrice * 10 : 0);
  const yearlyPrice = annualPrice;

  // Resolve limits safely (handling null, -1, or missing)
  const resolveLimit = (val, fallback = 0) => {
    if (val === null || val === undefined || val === '') return fallback;
    if (val === -1 || String(val).toLowerCase() === 'unlimited') return 99999;
    const num = Number(val);
    return isNaN(num) ? fallback : num;
  };

  const maxProducts = resolveLimit(rawPlan.maxProducts ?? limits.maxProducts, 500);
  const dailyBills = resolveLimit(rawPlan.dailyBills ?? limits.dailyBills ?? limits.dailyInvoices, 200);
  const maxUsers = resolveLimit(rawPlan.maxUsers ?? limits.maxUsers, 2);
  const maxBranches = resolveLimit(rawPlan.maxBranches ?? limits.maxBranches, 1);
  const activeSubscribers = Number(rawPlan.activeSubscribers ?? rawPlan.subscribersCount ?? 0) || 0;
  const isActive = rawPlan.isActive !== false;

  return {
    ...rawPlan,
    id: rawPlan.id || `plan_${Math.random().toString(36).substring(2, 9)}`,
    name: rawPlan.name || 'Subscription Plan',
    urdu: rawPlan.urdu || '',
    badge: rawPlan.badge || 'Tier',
    monthlyPrice: isNaN(monthlyPrice) ? 0 : Math.max(0, monthlyPrice),
    annualPrice: isNaN(annualPrice) ? 0 : Math.max(0, annualPrice),
    yearlyPrice: isNaN(yearlyPrice) ? 0 : Math.max(0, yearlyPrice),
    price: isNaN(monthlyPrice) ? 0 : Math.max(0, monthlyPrice),
    maxProducts,
    dailyBills,
    maxUsers,
    maxBranches,
    activeSubscribers,
    isActive,
    limits: {
      ...limits,
      maxProducts,
      dailyBills,
      maxUsers,
      maxBranches,
    },
    description: rawPlan.description || rawPlan.tagline || 'Specialized business POS subscription tier.',
    features: Array.isArray(rawPlan.features) ? rawPlan.features : [],
    color: rawPlan.color || 'from-indigo-500/20 to-purple-500/20 border-indigo-500/40 text-indigo-400',
    buttonColor: rawPlan.buttonColor || 'bg-indigo-600 hover:bg-indigo-500 text-white',
  };
};

export const initialIndustryPlans = {
  FOOTWEAR: [
    {
      id: 'footwear_starter',
      name: 'Footwear Single Outlet',
      urdu: 'جوتے سنگل شاپ پیکج',
      badge: 'Starter',
      monthlyPrice: 1800,
      annualPrice: 18000,
      maxProducts: 600,
      dailyBills: 150,
      maxUsers: 2,
      description: 'Ideal for small shoe shops, chappal stalls & bazaar counters with size 6-11 matrix.',
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/40 text-amber-400',
      buttonColor: 'bg-amber-600 hover:bg-amber-500 text-white',
    },
    {
      id: 'footwear_pro',
      name: 'Shoe Mart & Boutique Pro',
      urdu: 'شو مارٹ اور بوٹیک پرو',
      badge: 'Most Popular',
      monthlyPrice: 3500,
      annualPrice: 35000,
      maxProducts: 3000,
      dailyBills: 600,
      maxUsers: 5,
      description: 'High-volume footwear showrooms, broken size run auto-alerts, and brand turnover tracking.',
      color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/60 text-amber-300 ring-1 ring-amber-500/30',
      buttonColor: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black',
    },
    {
      id: 'footwear_enterprise',
      name: 'Footwear Chain & Factory',
      urdu: 'جوتے ہول سیل اور فیکٹری چین',
      badge: 'Enterprise',
      monthlyPrice: 6200,
      annualPrice: 62000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Shoe factories, carton packers, multi-counter and wholesale cash & carry footwear chains.',
      color: 'from-amber-600/20 to-rose-500/20 border-amber-600/40 text-amber-400',
      buttonColor: 'bg-amber-600 hover:bg-amber-500 text-white',
    },
  ],
  GARMENTS: [
    {
      id: 'garments_starter',
      name: 'Single Boutique',
      urdu: 'سنگل بوتیک پیکج',
      badge: 'Boutique Tier',
      monthlyPrice: 2000,
      annualPrice: 20000,
      maxProducts: 800,
      dailyBills: 150,
      maxUsers: 2,
      description: 'Ladies boutiques, tailor shops, and apparel stores with sizes S, M, L, XL, XXL.',
      color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/40 text-blue-400',
      buttonColor: 'bg-blue-600 hover:bg-blue-500 text-white',
    },
    {
      id: 'garments_pro',
      name: 'Fashion Outlet & Tailoring Pro',
      urdu: 'فیشن آؤٹ لیٹ اور ٹیلرنگ ماسٹر',
      badge: 'Most Popular',
      monthlyPrice: 3800,
      annualPrice: 38000,
      maxProducts: 4000,
      dailyBills: 800,
      maxUsers: 8,
      description: 'Alteration queue tracking, clothing hang-tag barcode printing, and seasonal lawn collections.',
      color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/60 text-blue-300 ring-1 ring-blue-500/30',
      buttonColor: 'bg-blue-500 hover:bg-blue-400 text-slate-950 font-black',
    },
    {
      id: 'garments_enterprise',
      name: 'Garments Department Store',
      urdu: 'گارمنٹس میگا شو روم چین',
      badge: 'Enterprise',
      monthlyPrice: 6800,
      annualPrice: 68000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Multi-floor fashion showrooms, bridal houses, and master tailoring workshop operations.',
      color: 'from-indigo-600/20 to-purple-500/20 border-indigo-600/40 text-indigo-400',
      buttonColor: 'bg-indigo-600 hover:bg-indigo-500 text-white',
    },
  ],
  GENERAL_STORE: [
    {
      id: 'supermart_starter',
      name: 'Neighborhood Kiryana',
      urdu: 'کریانہ و جنرل اسٹور',
      badge: 'Corner Shop',
      monthlyPrice: 1500,
      annualPrice: 15000,
      maxProducts: 400,
      dailyBills: 100,
      maxUsers: 2,
      description: 'Corner Kiryana store with loose scales (Kg/Grams) and Customer Khata Udhar book.',
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-400',
      buttonColor: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    },
    {
      id: 'supermart_pro',
      name: 'Supermarket Standard',
      urdu: 'ماڈرن سپر مارکیٹ اسٹینڈرڈ',
      badge: 'Most Popular',
      monthlyPrice: 3200,
      annualPrice: 32000,
      maxProducts: 3500,
      dailyBills: 1000,
      maxUsers: 6,
      description: 'Sub-second barcode terminal, expiry watchdog (<30 days), and carton unboxing.',
      color: 'from-emerald-500/20 to-cyan-500/20 border-emerald-500/60 text-emerald-300 ring-1 ring-emerald-500/30',
      buttonColor: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black',
    },
    {
      id: 'supermart_enterprise',
      name: 'Mega Mart / Cash & Carry',
      urdu: 'میگا کیش اینڈ کیری ہائپر مارٹ',
      badge: 'Enterprise',
      monthlyPrice: 5800,
      annualPrice: 58000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Multi-lane barcode checkout, supplier GRN payables, and high-volume warehouse replenishment.',
      color: 'from-emerald-600/20 to-blue-500/20 border-emerald-600/40 text-emerald-400',
      buttonColor: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    },
  ],
  PERFUME: [
    {
      id: 'perfume_starter',
      name: 'Attar & Fragrance Kiosk',
      urdu: 'عطر و پرفیوم اسٹال پیکج',
      badge: 'Fragrance Kiosk',
      monthlyPrice: 1800,
      annualPrice: 18000,
      maxProducts: 500,
      dailyBills: 120,
      maxUsers: 2,
      description: 'Mall fragrance kiosk, traditional Ittar shop, with precision ML & Tola volume dispensing.',
      color: 'from-purple-500/20 to-pink-500/20 border-purple-500/40 text-purple-400',
      buttonColor: 'bg-purple-600 hover:bg-purple-500 text-white',
    },
    {
      id: 'perfume_pro',
      name: 'Luxury Perfumery House',
      urdu: 'لگژری پرفیوم اور عطر ہاؤس',
      badge: 'Most Popular',
      monthlyPrice: 3600,
      annualPrice: 36000,
      maxProducts: 3000,
      dailyBills: 600,
      maxUsers: 5,
      description: 'Tester spray vs sold bottle ROI conversion auditor and bespoke client formula recipe vault.',
      color: 'from-purple-500/20 to-fuchsia-500/20 border-purple-500/60 text-purple-300 ring-1 ring-purple-500/30',
      buttonColor: 'bg-purple-500 hover:bg-purple-400 text-slate-950 font-black',
    },
    {
      id: 'perfume_enterprise',
      name: 'Attar Chain & Manufacturer',
      urdu: 'عطر فیکٹری اور برانڈڈ پرفیوم چین',
      badge: 'Enterprise',
      monthlyPrice: 6500,
      annualPrice: 65000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Bulk perfume oil drum inventory, wholesale tola packing, and centralized blend formulations.',
      color: 'from-purple-600/20 to-indigo-500/20 border-purple-600/40 text-purple-400',
      buttonColor: 'bg-purple-600 hover:bg-purple-500 text-white',
    },
  ],
  COSMETICS: [
    {
      id: 'cosmetics_starter',
      name: 'Cosmetics Single Outlet',
      urdu: 'کاسمیٹکس سنگل شاپ پیکج',
      badge: 'Starter',
      monthlyPrice: 1800,
      annualPrice: 18000,
      maxProducts: 800,
      dailyBills: 150,
      maxUsers: 2,
      description: 'Ideal for small cosmetics shops, makeup kiosks, and beauty counters with shade/variant & volume tracking.',
      color: 'from-pink-500/20 to-rose-500/20 border-pink-500/40 text-pink-400',
      buttonColor: 'bg-pink-600 hover:bg-pink-500 text-white',
    },
    {
      id: 'cosmetics_pro',
      name: 'Cosmetics & Beauty Pro',
      urdu: 'کاسمیٹکس اینڈ بیوٹی پرو',
      badge: 'Most Popular',
      monthlyPrice: 3400,
      annualPrice: 34000,
      maxProducts: 4000,
      dailyBills: 600,
      maxUsers: 6,
      description: 'Batch/expiry alerts, full shade/ml matrix, tester spray audit, and Customer Khata Udhar ledger.',
      color: 'from-pink-500/20 to-fuchsia-500/20 border-pink-500/60 text-pink-300 ring-1 ring-pink-500/30',
      buttonColor: 'bg-pink-500 hover:bg-pink-400 text-slate-950 font-black',
    },
    {
      id: 'cosmetics_enterprise',
      name: 'Cosmetics Mart & Multi-Branch',
      urdu: 'کاسمیٹکس مارٹ ملٹی برانچ',
      badge: 'Enterprise',
      monthlyPrice: 6000,
      annualPrice: 60000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Multi-branch cosmetics chains, beauty importer master catalog, unlimited SKUs and multi-counter terminals.',
      color: 'from-rose-600/20 to-pink-600/20 border-rose-600/40 text-rose-400',
      buttonColor: 'bg-rose-600 hover:bg-rose-500 text-white',
    },
  ],
  RESTAURANT_CAFE: [
    {
      id: 'restaurant_starter',
      name: 'Cafe & Chai Kiosk',
      urdu: 'کیفے، چائے و فاسٹ فوڈ کیوسک',
      badge: 'Starter',
      monthlyPrice: 2200,
      annualPrice: 22000,
      maxProducts: 300,
      dailyBills: 200,
      maxUsers: 2,
      description: 'Chai dhabas, burger/shawarma stalls, coffee shops with fast token generation & takeaway receipts.',
      color: 'from-orange-500/20 to-amber-500/20 border-orange-500/40 text-orange-400',
      buttonColor: 'bg-orange-600 hover:bg-orange-500 text-white',
    },
    {
      id: 'restaurant_pro',
      name: 'Restaurant & Fast Food Pro',
      urdu: 'ریسٹورنٹ اور فاسٹ فوڈ پرو',
      badge: 'Most Popular',
      monthlyPrice: 4200,
      annualPrice: 42000,
      maxProducts: 2000,
      dailyBills: 800,
      maxUsers: 6,
      description: 'Table management, KOT printing, Dine-In / Takeaway / Delivery modes, modifier add-ons & portion sizes.',
      color: 'from-orange-500/20 to-red-500/20 border-orange-500/60 text-orange-300 ring-1 ring-orange-500/30',
      buttonColor: 'bg-orange-500 hover:bg-orange-400 text-slate-950 font-black',
    },
    {
      id: 'restaurant_enterprise',
      name: 'Food Chain & Multi-Branch',
      urdu: 'فوڈ چین اور ملٹی برانچ ریسٹورنٹ',
      badge: 'Enterprise',
      monthlyPrice: 7500,
      annualPrice: 75000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Multi-branch food chains, centralized recipe cost tracking, kitchen display routing, and unlimited terminals.',
      color: 'from-orange-600/20 to-amber-600/20 border-orange-600/40 text-orange-400',
      buttonColor: 'bg-orange-600 hover:bg-orange-500 text-white',
    },
  ],
  PHARMACY: [
    {
      id: 'pharmacy_starter',
      name: 'Pharmacy Single Outlet',
      urdu: 'فارمیسی سنگل شاپ پیکج',
      badge: 'Starter',
      monthlyPrice: 2500,
      annualPrice: 25000,
      maxProducts: 2000,
      dailyBills: 250,
      maxUsers: 2,
      description: 'Ideal for neighborhood medical stores, clinics & dispensaries with formula search & expiry alerts.',
      color: 'from-teal-500/20 to-emerald-500/20 border-teal-500/40 text-teal-400',
      buttonColor: 'bg-teal-600 hover:bg-teal-500 text-white',
    },
    {
      id: 'pharmacy_pro',
      name: 'Pharmacy & Drug Store Pro',
      urdu: 'فارمیسی اور ڈرگ اسٹور پرو',
      badge: 'Most Popular',
      monthlyPrice: 4800,
      annualPrice: 48000,
      maxProducts: 8000,
      dailyBills: 800,
      maxUsers: 6,
      description: 'Near-expiry auto-alerts (30d), batch # tracking, strip/box billing, patient Khata and narcotics book.',
      color: 'from-teal-500/20 to-cyan-500/20 border-teal-500/60 text-teal-300 ring-1 ring-teal-500/30',
      buttonColor: 'bg-teal-500 hover:bg-teal-400 text-slate-950 font-black',
    },
    {
      id: 'pharmacy_enterprise',
      name: 'Hospital Pharmacy & Chain',
      urdu: 'ہسپتال فارمیسی اور میڈیکل چین',
      badge: 'Enterprise',
      monthlyPrice: 8500,
      annualPrice: 85000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Hospital indoor/outdoor pharmacies, pharma distributor depots, multi-counter billing and central formulary.',
      color: 'from-teal-600/20 to-emerald-600/20 border-teal-600/40 text-teal-400',
      buttonColor: 'bg-teal-600 hover:bg-teal-500 text-white',
    },
  ],
  WHOLESALE: [
    {
      id: 'wholesale_starter',
      name: 'Wholesale Single Depot',
      urdu: 'ہول سیل سنگل گودام پیکج',
      badge: 'Starter',
      monthlyPrice: 3000,
      annualPrice: 30000,
      maxProducts: 2500,
      dailyBills: 300,
      maxUsers: 3,
      description: 'Ideal for city wholesale traders, FMCG agencies & distributors with carton/piece billing and party Khatas.',
      color: 'from-amber-500/20 to-yellow-500/20 border-amber-500/40 text-amber-400',
      buttonColor: 'bg-amber-600 hover:bg-amber-500 text-white',
    },
    {
      id: 'wholesale_pro',
      name: 'Wholesale Distribution Pro',
      urdu: 'ڈسٹری بیوشن اور ایجنسی پرو',
      badge: 'Most Popular',
      monthlyPrice: 5500,
      annualPrice: 55000,
      maxProducts: 10000,
      dailyBills: 1200,
      maxUsers: 8,
      description: 'Carton/pack math, dual wholesale/retail pricing, B2B dealer Khata with previous balance on invoice & Bilty tracker.',
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/60 text-amber-300 ring-1 ring-amber-500/30',
      buttonColor: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black',
    },
    {
      id: 'wholesale_enterprise',
      name: 'Mega FMCG & Multi-Depot Chain',
      urdu: 'میگا ایف ایم سی جی اور ملٹی ڈپو نیٹ ورک',
      badge: 'Enterprise',
      monthlyPrice: 9500,
      annualPrice: 95000,
      maxProducts: 99999,
      dailyBills: 99999,
      maxUsers: 999,
      description: 'Regional distribution networks, delivery route management, gate passes, vehicle dispatching & unlimited terminals.',
      color: 'from-amber-600/20 to-yellow-600/20 border-amber-600/40 text-amber-400',
      buttonColor: 'bg-amber-600 hover:bg-amber-500 text-white',
    },
  ],
};

export const industryMetadata = [
  { id: 'FOOTWEAR', label: 'Footwear & Shoes', icon: '👟' },
  { id: 'GARMENTS', label: 'Garments & Boutique', icon: '👕' },
  { id: 'GENERAL_STORE', label: 'Supermart & Kiryana', icon: '🛒' },
  { id: 'PERFUME', label: 'Perfumery & Attar', icon: '🧪' },
  { id: 'COSMETICS', label: 'Cosmetics & Beauty', icon: '💄' },
  { id: 'RESTAURANT_CAFE', label: 'Restaurant & Cafe', icon: '🍔' },
  { id: 'PHARMACY', label: 'Pharmacy & Medical', icon: '💊' },
  { id: 'WHOLESALE', label: 'Wholesale & FMCG', icon: '📦' },
];

export const normalizeIndustryKey = (type) => {
  if (!type) return 'GENERAL_STORE';
  const norm = String(type).toUpperCase().trim();
  if (['SUPERMARKET', 'KIRYANA', 'GROCERY'].includes(norm)) return 'GENERAL_STORE';
  if (['RESTAURANT', 'CAFE', 'FOOD', 'RESTAURANT_CAFE'].includes(norm)) return 'RESTAURANT_CAFE';
  if (['PHARMACY', 'MEDICAL', 'CHEMIST'].includes(norm)) return 'PHARMACY';
  if (['WHOLESALE', 'DISTRIBUTION', 'FMCG', 'BULK', 'B2B'].includes(norm)) return 'WHOLESALE';
  if (['FOOTWEAR', 'SHOES'].includes(norm)) return 'FOOTWEAR';
  if (['GARMENTS', 'BOUTIQUE', 'CLOTH'].includes(norm)) return 'GARMENTS';
  if (['PERFUME', 'ATTAR'].includes(norm)) return 'PERFUME';
  if (['COSMETICS', 'BEAUTY'].includes(norm)) return 'COSMETICS';
  if (initialIndustryPlans[norm]) return norm;
  return 'GENERAL_STORE';
};

export const getStoreBusinessTiers = (businessType, configuredPlans = null) => {
  const normKey = normalizeIndustryKey(businessType);
  if (configuredPlans && Array.isArray(configuredPlans[normKey]) && configuredPlans[normKey].length > 0) {
    return configuredPlans[normKey].map(normalizePlan);
  }
  try {
    const saved = localStorage.getItem('naveedpos_plans_pricing');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed[normKey]) && parsed[normKey].length > 0) {
        return parsed[normKey].map(normalizePlan);
      }
    }
  } catch {}
  return (initialIndustryPlans[normKey] || initialIndustryPlans.GENERAL_STORE || []).map(normalizePlan);
};

const PlansAndPricing = () => {
  const [activeModule, setActiveModule] = useState('FOOTWEAR');
  const [plansByModule, setPlansByModule] = useState(() => {
    try {
      const saved = localStorage.getItem('naveedpos_plans_pricing');
      if (saved) {
        const parsed = JSON.parse(saved);
        const normalized = {};
        Object.keys(parsed).forEach((k) => {
          if (Array.isArray(parsed[k])) {
            normalized[k] = parsed[k].map(normalizePlan);
          }
        });
        return { ...initialIndustryPlans, ...normalized };
      }
    } catch {}
    const init = {};
    Object.keys(initialIndustryPlans).forEach((k) => {
      init[k] = initialIndustryPlans[k].map(normalizePlan);
    });
    return init;
  });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedQuotaPlanId, setExpandedQuotaPlanId] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState({
    name: '',
    urdu: '',
    badge: 'Custom Tier',
    monthlyPrice: 2500,
    annualPrice: 25000,
    maxProducts: 2000,
    dailyBills: 500,
    maxUsers: 4,
    description: '',
  });

  useEffect(() => {
    const loadBackendPlans = async () => {
      try {
        const res = await superAdminService.getPlans();
        if (res?.data?.plans) {
          const backendModulePlans = res.data.plans;
          setPlansByModule((prev) => {
            const merged = { ...prev };
            Object.keys(backendModulePlans).forEach((mod) => {
              const incoming = Array.isArray(backendModulePlans[mod])
                ? backendModulePlans[mod].map(normalizePlan)
                : [];
              if (incoming.length > 0) {
                if (Array.isArray(merged[mod]) && merged[mod].length > 0) {
                  merged[mod] = merged[mod].map((localP) => {
                    const match = incoming.find((bp) => bp.id === localP.id);
                    if (match) {
                      return normalizePlan({
                        ...localP,
                        ...match,
                        monthlyPrice: match.monthlyPrice ?? localP.monthlyPrice,
                        annualPrice: match.yearlyPrice ?? match.annualPrice ?? localP.annualPrice,
                        maxProducts: match.maxProducts ?? match.limits?.maxProducts ?? localP.maxProducts,
                        maxUsers: match.maxUsers ?? match.limits?.maxUsers ?? localP.maxUsers,
                        dailyBills: match.dailyBills ?? match.limits?.dailyBills ?? localP.dailyBills,
                      });
                    }
                    return normalizePlan(localP);
                  });
                } else {
                  merged[mod] = incoming;
                }
              }
            });
            return merged;
          });
        }
      } catch {
        // Fallback to local state
      }
    };
    loadBackendPlans();
  }, []);

  const currentPlans = (
    plansByModule[activeModule] ||
    initialIndustryPlans[activeModule] ||
    plansByModule.GENERAL_STORE ||
    initialIndustryPlans.GENERAL_STORE ||
    []
  ).map(normalizePlan);

  const handlePlanFieldChange = (id, field, value) => {
    setPlansByModule((prev) => {
      const activeList = (prev[activeModule] || initialIndustryPlans[activeModule] || []).map(normalizePlan);
      return {
        ...prev,
        [activeModule]: activeList.map((plan) => {
          if (plan.id !== id) return plan;
          const numVal = value === '' ? 0 : Number(value);
          const safeVal = isNaN(numVal) ? 0 : Math.max(0, numVal);
          const updated = {
            ...plan,
            [field]: safeVal,
          };
          if (field === 'monthlyPrice') updated.price = safeVal;
          if (field === 'annualPrice') updated.yearlyPrice = safeVal;
          if (['maxProducts', 'maxUsers', 'dailyBills', 'maxBranches'].includes(field)) {
            updated.limits = {
              ...(updated.limits || {}),
              [field]: safeVal,
            };
          }
          return normalizePlan(updated);
        }),
      };
    });
  };

  const handleTogglePlan = (id) => {
    setPlansByModule((prev) => {
      const activeList = (prev[activeModule] || initialIndustryPlans[activeModule] || []).map(normalizePlan);
      return {
        ...prev,
        [activeModule]: activeList.map((plan) =>
          plan.id === id ? { ...plan, isActive: plan.isActive === false } : plan
        ),
      };
    });
  };

  const handleAddCustomPlan = (e) => {
    e.preventDefault();
    if (!newPlan.name.trim()) return;
    const tierId = `${activeModule.toLowerCase()}_${Date.now().toString(36)}`;
    const created = normalizePlan({
      ...newPlan,
      id: tierId,
      monthlyPrice: Number(newPlan.monthlyPrice) || 0,
      annualPrice: Number(newPlan.annualPrice) || 0,
      maxProducts: Number(newPlan.maxProducts) || 500,
      dailyBills: Number(newPlan.dailyBills) || 200,
      maxUsers: Number(newPlan.maxUsers) || 2,
    });
    setPlansByModule((prev) => {
      const activeList = (prev[activeModule] || initialIndustryPlans[activeModule] || []).map(normalizePlan);
      return {
        ...prev,
        [activeModule]: [...activeList, created],
      };
    });
    setIsAddModalOpen(false);
    setNewPlan({
      name: '',
      urdu: '',
      badge: 'Custom Tier',
      monthlyPrice: 2500,
      annualPrice: 25000,
      maxProducts: 2000,
      dailyBills: 500,
      maxUsers: 4,
      description: '',
    });
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      localStorage.setItem('naveedpos_plans_pricing', JSON.stringify(plansByModule));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('naveedpos_plans_updated'));
      }
      await superAdminService.updatePlans({
        module: activeModule,
        plans: plansByModule[activeModule] || [],
        allPlans: plansByModule,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch {
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 overflow-x-hidden">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5 text-indigo-500 dark:text-indigo-400 flex-shrink-0" />
            <h2 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
              SaaS Subscription Plans &amp; Pricing
            </h2>
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 dark:border-indigo-500/40 rounded-full">
              PKR Currency
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Configure monthly and annual subscription rates, inventory quotas, and limits tailored per Pakistani retail sector.
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs rounded-xl border border-slate-300 dark:border-slate-700 shadow-xs active:scale-[0.97] transition min-h-[44px]"
            title="Add Custom Tier for this Industry"
          >
            <Plus className="w-4 h-4 text-indigo-500" />
            <span>Add Plan Tier</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-[0.97] transition min-h-[44px] disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Saving to Database...</span>
              </>
            ) : savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Settings Saved!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Plan Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 8 Industry Vertical Selector Tabs */}
      <div className="flex items-center p-1.5 bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl gap-1.5 overflow-x-auto no-scrollbar pb-2 sm:pb-1.5 max-w-full">
        {industryMetadata.map((ind) => {
          const isSel = activeModule === ind.id;
          return (
            <button
              key={ind.id}
              type="button"
              onClick={() => setActiveModule(ind.id)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 whitespace-nowrap active:scale-95 min-h-[44px] flex-shrink-0 ${
                isSel
                  ? 'bg-brand-600 text-white shadow-md font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/60'
              }`}
            >
              <span>{ind.icon}</span>
              <span>{ind.label}</span>
            </button>
          );
        })}
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {(currentPlans || []).map((plan) => {
          const isInactive = plan.isActive === false;
          const isExpandedQuota = expandedQuotaPlanId === plan.id;

          return (
            <div
              key={plan.id}
              className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between transition relative overflow-hidden shadow-sm ${
                isInactive ? 'opacity-70 grayscale-[20%]' : ''
              } ${plan.color || ''}`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white">
                      {plan.badge || 'Tier'}
                    </span>
                    {isInactive && (
                      <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                        Inactive
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePlan(plan.id)}
                      className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1 transition"
                      title={isInactive ? 'Activate this tier' : 'Deactivate this tier'}
                    >
                      {isInactive ? (
                        <ToggleLeft className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ToggleRight className="w-5 h-5 text-emerald-500" />
                      )}
                    </button>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      ID: {plan.id}
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  {plan.name}
                </h3>
                {plan.urdu && (
                  <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-2 font-sans" dir="rtl">
                    {plan.urdu}
                  </p>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  {plan.description}
                </p>

                {/* Price Inputs */}
                <div className="space-y-3 bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/80 mb-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Monthly Fee (PKR)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">
                        Rs.
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={plan.monthlyPrice === 0 ? '' : plan.monthlyPrice}
                        placeholder="0"
                        onChange={(e) => handlePlanFieldChange(plan.id, 'monthlyPrice', e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 min-h-[44px]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Annual Fee (PKR - 2 Months Free)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">
                        Rs.
                      </span>
                      <input
                        type="number"
                        min="0"
                        value={plan.annualPrice === 0 ? '' : plan.annualPrice}
                        placeholder="0"
                        onChange={(e) => handlePlanFieldChange(plan.id, 'annualPrice', e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-base sm:text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Plan Limits & Quota Displays */}
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 py-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Max Products</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatLimitDisplay(plan.maxProducts, 'SKUs')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 py-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Daily Billing Receipts</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatLimitDisplay(plan.dailyBills, 'Bills / Day')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 py-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Cashier Staff Logins</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatLimitDisplay(plan.maxUsers, 'Users')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 py-1 border-b border-slate-100 dark:border-slate-800">
                    <span>Industry Specialized Module</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Full Access
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300 py-1">
                    <span>WhatsApp Digital Receipts</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Included
                    </span>
                  </div>
                </div>

                {/* Optional Quota Editor Accordion */}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() => setExpandedQuotaPlanId(isExpandedQuota ? null : plan.id)}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>{isExpandedQuota ? 'Hide Quota Settings' : 'Customize Plan Quotas'}</span>
                  </button>

                  {isExpandedQuota && (
                    <div className="mt-2.5 p-3 bg-slate-100/80 dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5 animate-fadeIn">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                          Max Products Quota (99999 = Unlimited)
                        </label>
                        <input
                          type="number"
                          value={plan.maxProducts === 0 ? '' : plan.maxProducts}
                          placeholder="e.g. 1000 or 99999"
                          onChange={(e) => handlePlanFieldChange(plan.id, 'maxProducts', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                          Daily Billing Receipts (99999 = Unlimited)
                        </label>
                        <input
                          type="number"
                          value={plan.dailyBills === 0 ? '' : plan.dailyBills}
                          placeholder="e.g. 200 or 99999"
                          onChange={(e) => handlePlanFieldChange(plan.id, 'dailyBills', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                          Cashier Staff Accounts (999 = Unlimited)
                        </label>
                        <input
                          type="number"
                          value={plan.maxUsers === 0 ? '' : plan.maxUsers}
                          placeholder="e.g. 5 or 999"
                          onChange={(e) => handlePlanFieldChange(plan.id, 'maxUsers', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                className={`w-full mt-5 py-2.5 rounded-xl font-bold text-xs transition active:scale-[0.98] min-h-[44px] flex items-center justify-center space-x-1.5 ${
                  plan.buttonColor || 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                <span>Update {plan.name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Custom Tier Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  Add New Plan Tier ({activeModule})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCustomPlan} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Plan Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPlan.name}
                    onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                    placeholder="e.g. Mart Ultra Wholesale"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Urdu Name (Optional)
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={newPlan.urdu}
                    onChange={(e) => setNewPlan({ ...newPlan, urdu: e.target.value })}
                    placeholder="e.g. سپر ہول سیل پیکج"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tier Badge
                  </label>
                  <input
                    type="text"
                    value={newPlan.badge}
                    onChange={(e) => setNewPlan({ ...newPlan, badge: e.target.value })}
                    placeholder="e.g. B2B Special"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Monthly Fee (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newPlan.monthlyPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, monthlyPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Annual Fee (PKR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newPlan.annualPrice}
                    onChange={(e) => setNewPlan({ ...newPlan, annualPrice: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Max Products (SKUs)
                  </label>
                  <input
                    type="number"
                    value={newPlan.maxProducts}
                    onChange={(e) => setNewPlan({ ...newPlan, maxProducts: e.target.value })}
                    placeholder="99999 = Unlimited"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Daily Bills Quota
                  </label>
                  <input
                    type="number"
                    value={newPlan.dailyBills}
                    onChange={(e) => setNewPlan({ ...newPlan, dailyBills: e.target.value })}
                    placeholder="99999 = Unlimited"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Staff Accounts
                  </label>
                  <input
                    type="number"
                    value={newPlan.maxUsers}
                    onChange={(e) => setNewPlan({ ...newPlan, maxUsers: e.target.value })}
                    placeholder="999 = Unlimited"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows="2"
                  value={newPlan.description}
                  onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })}
                  placeholder="Tailored for high-growth Pakistani retail operations..."
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold min-h-[40px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold min-h-[40px] shadow-sm"
                >
                  Create Plan Tier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlansAndPricing;
