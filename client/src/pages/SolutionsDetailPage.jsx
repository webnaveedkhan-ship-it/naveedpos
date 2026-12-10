import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Check,
  ArrowRight,
  ShieldCheck,
  Layers,
  RefreshCw,
  Clock,
  ChevronRight,
  ShoppingBag,
  Zap,
  Tag,
  Calendar,
  Lock,
  ChevronDown,
  Phone,
  BarChart3,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const SOLUTIONS_DATA = {
  GENERAL_STORE: {
    id: 'GENERAL_STORE',
    slug: 'grocery',
    title: 'Grocery & Kiryana POS Software',
    urduTitle: 'کریانہ اور گروسری اسٹور سافٹ ویئر',
    tagline: 'High-speed barcode scanner checkout, loose scales (Kg/Grams), thermal receipts & smart Khata.',
    heroDesc:
      'Built for neighborhood Kiryana stores, grocery marts, and daily retail counters across Pakistan. Manage fast barcode billing, loose weight items, shelf stock, and customer Udhar cleanly.',
    icon: '🏬',
    badge: 'Grocery & Kiryana Edition',
    accentColor: 'from-emerald-500 to-green-600',
    borderAccent: 'border-emerald-500/40',
    bgAccent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    buttonColor:
      'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white',
    categories: ['Grocery & Staples', 'Beverages & Tea', 'Dairy & Eggs', 'Snacks & Biscuits', 'Household & Detergents'],
    features: [
      {
        icon: '⚡',
        title: 'Sub-Second Barcode POS',
        desc: 'Scan barcodes rapidly for high customer traffic at checkout with keyboard shortcuts (F2/F4).',
      },
      {
        icon: '⚖️',
        title: 'Loose Weight Scale (KG/Grams)',
        desc: 'Sell loose sugar, rice, flour, pulses, and spices by exact weight at the billing counter.',
      },
      {
        icon: '🧾',
        title: 'Urdu 80mm Thermal Receipts',
        desc: 'Print clean receipts in Urdu/English with shop logo, zero sales tax, and itemized totals.',
      },
      {
        icon: '⏳',
        title: 'Expiry & Low-Stock Watchdog',
        desc: 'Automatic alerts before dairy, bread, and packaged grocery items run low or near expiry.',
      },
      {
        icon: '📦',
        title: 'Carton-to-Shelf Unboxing',
        desc: 'Convert wholesale master cartons into individual retail shelf packs with automatic stock sync.',
      },
      {
        icon: '📱',
        title: 'Smart Khata & WhatsApp Slips',
        desc: 'Maintain customer Udhar ledgers, credit limits, Wasooli entries, and 1-click WhatsApp reminders.',
      },
    ],
    pricingTiers: [
      {
        id: 'grocery_starter',
        name: 'Neighborhood Kiryana',
        urdu: 'کریانہ و جنرل اسٹور',
        monthly: 'Rs. 1,500',
        yearly: 'Rs. 15,000',
        period: '/ month',
        badge: 'Starter Counter',
        limits: 'Max 500 SKUs • 500 Khata Accounts',
        features: [
          'Fast Barcode & Search Billing',
          'Loose Weight Scales (Kg/Grams)',
          'Customer Khata Udhar & Wasooli Book',
          '80mm Urdu Thermal Receipt Printing',
        ],
      },
      {
        id: 'grocery_pro',
        name: 'Grocery & Supermart Standard',
        urdu: 'ماڈرن گروسری اینڈ سپر مارٹ',
        monthly: 'Rs. 3,200',
        yearly: 'Rs. 32,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 3,500 SKUs • 5,000 Khata Accounts',
        features: [
          'Sub-Second Barcode Scanner Checkout',
          'Expiry Date Watchdog (<30 Days)',
          'Carton-to-Piece Auto Unboxing',
          'WhatsApp Digital Bills & Khata Reminders',
          'Day-End Cash Drawer (Sham Ka Hisaab)',
        ],
      },
      {
        id: 'grocery_enterprise',
        name: 'Mega Mart / Cash & Carry',
        urdu: 'میگا سپر مارٹ / کیش اینڈ کیری',
        monthly: 'Rs. 5,500',
        yearly: 'Rs. 55,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited SKUs • Multi-Counter',
        features: [
          'Multi-Cashier Counters & Role Permissions',
          'Supplier Ledger & Purchase Orders',
          'Barcode Sticker Generator & Printing',
          'Priority 24/7 WhatsApp & Phone Support',
        ],
      },
    ],
  },
  SUPERMARKET: {
    id: 'SUPERMARKET',
    slug: 'supermart',
    title: 'Supermart & Cash & Carry POS Software',
    urduTitle: 'سپر مارکیٹ اور کیش اینڈ کیری سافٹ ویئر',
    tagline: 'High-volume counter billing, barcode label generation, inventory control, and Urdu thermal slips.',
    heroDesc:
      'Engineered for busy supermarkets, departmental marts, and mini-marts in Pakistan. Speed up checkout lanes, track every SKU in real time, and reconcile daily cash drawer balances effortlessly.',
    icon: '🛒',
    badge: 'Supermart Edition',
    accentColor: 'from-teal-500 to-emerald-600',
    borderAccent: 'border-teal-500/40',
    bgAccent: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    buttonColor:
      'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white',
    categories: ['Aata, Rice & Grains', 'Cooking Oil & Ghee', 'Dairy & Bakery', 'Beverages & Tea', 'Personal & Home Care'],
    features: [
      {
        icon: '⚡',
        title: 'Multi-Lane Barcode Billing',
        desc: 'Sub-second USB/laser barcode scanning with instant item lookup and zero checkout lag.',
      },
      {
        icon: '🏷️',
        title: 'Built-In Barcode Sticker Studio',
        desc: 'Generate and print retail barcode labels for unbranded packs, dry fruits, and shelf items.',
      },
      {
        icon: '🧾',
        title: '80mm Urdu & English Receipts',
        desc: 'Clean thermal receipts with store header, bilingual item lines, discounts, and Khata balance.',
      },
      {
        icon: '📦',
        title: 'Real-Time Shelf & Carton Stock',
        desc: 'Track unit and carton inventory with automated low-stock and near-expiry alerts.',
      },
      {
        icon: '📒',
        title: 'Smart Customer Khata & Limits',
        desc: 'Record Udhar sales, set customer credit thresholds, and collect partial Wasooli payments.',
      },
      {
        icon: '💵',
        title: 'Pakistani Banknote Cash Audit',
        desc: 'Count drawer notes (Rs. 5000 to Rs. 10) at day-end to match cash sales and store expenses.',
      },
    ],
    pricingTiers: [
      {
        id: 'supermart_starter',
        name: 'Mini-Mart Counter',
        urdu: 'منی مارٹ کاؤنٹر پیکج',
        monthly: 'Rs. 2,000',
        yearly: 'Rs. 20,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 1,000 SKUs • 1,000 Khata Accounts',
        features: [
          'USB & Camera Barcode Billing',
          '80mm Thermal Receipt Printing',
          'Inventory & Low-Stock Alerts',
          'Customer Khata & Wasooli Book',
        ],
      },
      {
        id: 'supermart_pro',
        name: 'Supermart Pro',
        urdu: 'سپر مارٹ پرو پیکج',
        monthly: 'Rs. 3,800',
        yearly: 'Rs. 38,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 5,000 SKUs • 10,000 Khata Accounts',
        features: [
          'High-Speed Barcode POS Terminal',
          'Barcode Sticker Generator & Printing',
          '30-Day Near-Expiry Watchdog',
          'WhatsApp Receipt & Khata Reminders',
          'Day-End Cash Drawer Audit',
        ],
      },
      {
        id: 'supermart_enterprise',
        name: 'Cash & Carry Enterprise',
        urdu: 'کیش اینڈ کیری انٹرپرائز',
        monthly: 'Rs. 5,500',
        yearly: 'Rs. 55,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited SKUs • Multi-Staff',
        features: [
          'Multi-Cashier Staff Role Access',
          'Supplier Accounts & Expense Tracking',
          'Offline-First Billing & Sync',
          'Priority 24/7 Support',
        ],
      },
    ],
  },
  RETAIL: {
    id: 'GENERAL_STORE',
    slug: 'retail',
    title: 'General Retail Shop POS Software',
    urduTitle: 'جنرل ریٹیل شاپ سافٹ ویئر',
    tagline: 'Simple billing, barcode scanning, thermal receipt printing, inventory control & customer Khata.',
    heroDesc:
      'Designed for Pakistani retail shops looking to replace paper registers with an easy, fast, offline-resilient POS & Khata system in under 60 seconds.',
    icon: '🏪',
    badge: 'Retail Edition',
    accentColor: 'from-cyan-500 to-teal-600',
    borderAccent: 'border-cyan-500/40',
    bgAccent: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    buttonColor:
      'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white',
    categories: ['Everyday Essentials', 'Packaged Goods', 'Beverages & Snacks', 'Household Supplies', 'General Retail'],
    features: [
      {
        icon: '⚡',
        title: '1-Click POS Counter Billing',
        desc: 'Bill customers in seconds using barcode scanner, SKU search, or quick product tiles.',
      },
      {
        icon: '🧾',
        title: '80mm Thermal Slip & WhatsApp',
        desc: 'Print thermal paper receipts or send crisp digital bills directly via WhatsApp.',
      },
      {
        icon: '📦',
        title: 'Live Stock & Margin Tracking',
        desc: 'Monitor purchase cost, retail price, profit per item, and low-stock reorder alerts.',
      },
      {
        icon: '📒',
        title: 'Digital Khata Udhar Ledger',
        desc: 'Keep every credit sale and payment recovery synced safely in the cloud.',
      },
      {
        icon: '🔄',
        title: 'Easy Returns & Exchanges',
        desc: 'Handle customer returns cleanly with automatic stock restoration and drawer adjustment.',
      },
      {
        icon: '📊',
        title: 'Daily Profit & Cash Reports',
        desc: 'View today, weekly, and monthly revenue, expenses, and net profit at a glance.',
      },
    ],
    pricingTiers: [
      {
        id: 'retail_starter',
        name: 'Retail Starter',
        urdu: 'ریٹیل اسٹارٹر پیکج',
        monthly: 'Rs. 1,500',
        yearly: 'Rs. 15,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 500 SKUs • Single Counter',
        features: [
          'POS Billing & Barcode Scanning',
          '80mm Thermal Receipt Printing',
          'Inventory & Low-Stock Tracking',
          'Customer Khata Ledger',
        ],
      },
      {
        id: 'retail_pro',
        name: 'Retail Growth Pro',
        urdu: 'ریٹیل گروتھ پرو',
        monthly: 'Rs. 3,000',
        yearly: 'Rs. 30,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 3,000 SKUs • 5,000 Customers',
        features: [
          'Barcode Sticker Generator',
          'WhatsApp Bill & Khata Slips',
          'Sales Returns & Expense Ledger',
          'Day-End Cash Drawer Audit',
        ],
      },
      {
        id: 'retail_enterprise',
        name: 'Retail Multi-Counter',
        urdu: 'ریٹیل ملٹی کاؤنٹر',
        monthly: 'Rs. 5,500',
        yearly: 'Rs. 55,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited SKUs • Multi-Cashier',
        features: [
          'Cashier & Manager Role Controls',
          'Supplier Purchases & Payables',
          'Offline Sync & Cloud Backups',
          'Priority 24/7 Support',
        ],
      },
    ],
  },
};

const normalizeIndustryKey = (param) => {
  const raw = (param || '').toLowerCase().trim();
  if (raw.includes('supermart')) return 'SUPERMARKET';
  if (raw.includes('retail')) return 'RETAIL';
  return 'GENERAL_STORE';
};

export default function SolutionsDetailPage() {
  const { industry } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin, isImpersonating } = useAuth();
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'

  const activeKey = normalizeIndustryKey(industry);
  const data = SOLUTIONS_DATA[activeKey] || SOLUTIONS_DATA.GENERAL_STORE;

  const handleLaunchTrial = (planId = null) => {
    navigate(`/free-trial?industry=${data.id}${planId ? `&plan=${planId}` : ''}`);
  };

  const handleGoToApp = () => {
    if (isSuperAdmin && !isImpersonating) navigate('/super-admin');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-white/90 dark:bg-slate-950/90 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          <Link to="/" className="flex items-center gap-2 min-w-0 shrink">
            <span className="text-base sm:text-xl font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Naveed<span className="text-emerald-500">POS</span>
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full whitespace-nowrap">
              Retail &amp; Supermart SaaS
            </span>
          </Link>

          {/* Retail / Grocery / Supermart Switcher Pills */}
          <div className="hidden lg:flex items-center space-x-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
            {Object.values(SOLUTIONS_DATA).map((sol) => (
              <Link
                key={sol.slug}
                to={`/solutions/${sol.slug}`}
                className={`px-3 py-1.5 rounded-xl transition flex items-center space-x-1.5 ${
                  sol.slug === data.slug
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{sol.icon}</span>
                <span>{sol.badge.split(' ')[0]}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            <ThemeToggle />
            {isAuthenticated ? (
              <button
                onClick={handleGoToApp}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition active:scale-95 flex items-center space-x-1.5 whitespace-nowrap"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Login
                </Link>
                <button
                  onClick={() => handleLaunchTrial()}
                  className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl shadow-md transition active:scale-95 whitespace-nowrap ${data.buttonColor}`}
                >
                  <span className="sm:hidden">Free Trial</span>
                  <span className="hidden sm:inline">Start 14-Day Free Trial</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Horizontal Retail Switcher Bar */}
        <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center overflow-x-auto no-scrollbar gap-1.5 max-w-full">
          {Object.values(SOLUTIONS_DATA).map((sol) => (
            <Link
              key={sol.slug}
              to={`/solutions/${sol.slug}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 flex-shrink-0 whitespace-nowrap min-h-[36px] ${
                sol.slug === data.slug
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-black shadow-xs ring-1 ring-emerald-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{sol.icon}</span>
              <span>{sol.badge.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-bold shadow-xs bg-white dark:bg-slate-900">
            <span className="text-lg">{data.icon}</span>
            <span className="font-extrabold text-slate-800 dark:text-slate-200">{data.badge}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">100% Pakistani Retail &amp; Supermart Ready</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {data.title}
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-sans" dir="rtl">
            {data.urduTitle}
          </p>

          <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            {data.heroDesc}
          </p>

          {/* Quick Categories Bar */}
          {Array.isArray(data?.categories) && data.categories.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Presets:</span>
              {data.categories.map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
                >
                  {c}
                </span>
              ))}
            </div>
          )}

          {/* CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => handleLaunchTrial()}
              className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-black text-sm shadow-xl flex items-center justify-center space-x-2 transition active:scale-95 ${data.buttonColor}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Start 14-Day Free Trial (No Card Needed)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/showcase"
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-center space-x-1.5"
            >
              <span>Explore Interactive Live Demo</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Purpose-Built Retail &amp; Grocery Engineering
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Core POS, Barcode, Stock &amp; Khata Features
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything your counters need to speed up billing, print 80mm thermal receipts, prevent stock leakage, and manage customer Khata.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(data?.features || []).map((feat, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition space-y-3 relative overflow-hidden"
            >
              <div className="text-3xl">{feat.icon}</div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {feat.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 bg-slate-100/70 dark:bg-slate-900/40 border-t border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              PKR Subscription Plans
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Honest, Transparent Pricing for {data.title.split(' ')[0]} Stores
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Pay via JazzCash, EasyPaisa, or direct bank transfer. No hidden setup fees.
            </p>

            {/* Monthly / Yearly Toggle */}
            <div className="pt-2 flex items-center justify-center space-x-2">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  billingCycle === 'monthly'
                    ? 'bg-brand-600 text-white shadow-md font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-brand-600 text-white shadow-md font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <span>Annual Billing</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500 text-slate-950 font-black">
                  2 Months Free
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-stretch">
            {(data?.pricingTiers || data?.plans || []).map((tier) => {
              const price = billingCycle === 'yearly' ? tier.yearly : tier.monthly;
              const period = billingCycle === 'yearly' ? '/ year' : '/ month';
              return (
                <div
                  key={tier.id}
                  className={`bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border flex flex-col justify-between transition relative shadow-lg ${
                    tier.popular
                      ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-brand-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute top-4 right-4 bg-brand-500 text-slate-950 font-black text-[10px] uppercase px-2.5 py-1 rounded-full shadow-xs">
                      {tier.badge}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      {!tier.popular && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {tier.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                        {tier.name}
                      </h3>
                      {tier.urdu && (
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-sans" dir="rtl">
                          {tier.urdu}
                        </p>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                      <span className="text-3xl font-black">{price}</span>
                      <span className="text-xs text-slate-500">{period}</span>
                    </div>

                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {tier.limits}
                    </p>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {(tier?.features || []).map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={() => handleLaunchTrial(tier.id)}
                      className={`w-full py-3 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 shadow-md ${
                        tier.popular
                          ? data.buttonColor
                          : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100'
                      }`}
                    >
                      <span>Get Started with {tier.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="bg-gradient-to-r from-brand-600 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 shadow-2xl space-y-4">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Ready to upgrade your {data.title.split(' ')[0]} store?
          </h2>
          <p className="text-sm sm:text-base text-brand-100 max-w-2xl mx-auto">
            Get complete setup in 60 seconds with fast barcode billing, 80mm thermal receipt printing, inventory/stock control, and customer Khata.
          </p>
          <div className="pt-4">
            <button
              onClick={() => handleLaunchTrial()}
              className="px-8 py-4 bg-white text-slate-950 font-black text-sm rounded-2xl shadow-xl hover:bg-slate-100 transition active:scale-95 inline-flex items-center space-x-2"
            >
              <span>Start 14-Day Free Trial Now</span>
              <ArrowRight className="w-4 h-4 text-brand-600" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
