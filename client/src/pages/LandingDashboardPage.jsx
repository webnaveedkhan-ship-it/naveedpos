import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/common/ThemeToggle';
import {
  Store,
  ShoppingCart,
  Package,
  BookOpen,
  TrendingUp,
  Receipt,
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Printer,
  MessageSquare,
  Building2,
  HelpCircle,
  Phone,
  BarChart3,
  Layers,
  Check,
  DollarSign,
  ChevronRight,
  ChevronDown,
  Play,
  Lock,
  Menu,
  X,
} from 'lucide-react';

const LandingDashboardPage = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, isSuperAdmin, isImpersonating } = useAuth();
  const [isDemoLoading, setIsDemoLoading] = useState(false);
  const [activeDemoModule, setActiveDemoModule] = useState('FOOTWEAR');
  const [pricingModule, setPricingModule] = useState('FOOTWEAR');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const INDUSTRY_PLANS = {
    FOOTWEAR: {
      id: 'FOOTWEAR',
      title: 'Footwear & Shoes',
      urdu: 'جوتے اور چپل اسٹور',
      price: 'Rs. 3,500',
      period: '/ month',
      desc: 'Optimized for shoe stores, footwear retail chains, and Peshawari chappal makers.',
      features: [
        'Single / Multi-Counter Footwear POS',
        'Size-Run Matrix (Sizes 6 through 11)',
        'Broken Size Run & Restock Alerts',
        'Customer Khata Ledger with WhatsApp Reminder',
        'Thermal Pair & Box Barcode Label Printing',
        'Size Exchange & Defective Return Tracking',
      ],
    },
    GARMENTS: {
      id: 'GARMENTS',
      title: 'Garments & Boutique',
      urdu: 'کپڑے اور ملبوسات بوتیک',
      price: 'Rs. 3,500',
      period: '/ month',
      desc: 'Engineered for apparel shops, fashion boutiques, and cloth merchants.',
      features: [
        'High-Speed Counter Billing & Discounts',
        'Size & Color Matrix (S, M, L, XL, XXL)',
        'Customer Alteration & Tailoring Tracking',
        'Seasonal Lawn Collection & Dead Stock Insights',
        'WhatsApp Invoices & Udhar Payment Slips',
        'Daily Cashier Sales Reconciliation',
      ],
    },
    GENERAL_STORE: {
      id: 'GENERAL_STORE',
      title: 'Super Mart & Kiryana',
      urdu: 'کریانہ اور سپر مارٹ',
      price: 'Rs. 4,500',
      period: '/ month',
      desc: 'Built for high-volume grocery marts, Kiryana general stores, and cash & carry.',
      features: [
        'Laser Barcode Scanner Instant Checkout',
        'Loose-Item KG & Fractional Gram Billing',
        'Multi-Cashier Counters with Role Permissions',
        'Daily Drawer Cash Hisaab (Pakistani Banknotes)',
        'Urdu 80mm Thermal Receipt Printing',
        'Smart Customer Khata with Debt Limits',
      ],
    },
    PERFUME: {
      id: 'PERFUME',
      title: 'Perfumery & Attar',
      urdu: 'عطر اور پرفیوم ہاؤس',
      price: 'Rs. 3,500',
      period: '/ month',
      desc: 'Designed for fragrance boutiques, attar houses, and perfume oil blenders.',
      features: [
        'Bottles, Tester Vials & Spray Billing',
        'Fractional Milliliter (ML) & Tola Measuring',
        'Tester Bottle Depletion Audit',
        'Custom Oil-to-Alcohol Blend Formulations',
        'WhatsApp Digital Receipt & Khata',
        'Top Fragrance Family Revenue Reports',
      ],
    },
    COSMETICS: {
      id: 'COSMETICS',
      title: 'Cosmetics & Beauty',
      urdu: 'کاسمیٹکس اور بیوٹی مارٹ',
      price: 'Rs. 3,400',
      period: '/ month',
      desc: 'Engineered for cosmetics stores, skincare retailers, and beauty counters.',
      features: [
        'Shade, Tone & Swatch Matrix (115, 120, Red 205)',
        'Volume / ML & Tester Item Tracking',
        'Universal Sales Return & Shade Exchange',
        'Batch Number & Expiry Date Alert Warning',
        'WhatsApp Beauty Receipt & Khata Ledger',
        'Brand Category & Cosmetic Profit Reports',
      ],
    },
    RESTAURANT_CAFE: {
      id: 'RESTAURANT_CAFE',
      title: 'Restaurant & Cafe',
      urdu: 'ریسٹورنٹ، کیفے اور فاسٹ فوڈ',
      price: 'Rs. 4,200',
      period: '/ month',
      desc: 'Engineered for dine-in family restaurants, cafes, tea kiosks, and fast food joints.',
      features: [
        'Dine-In, Takeaway & Delivery 1-Tap Switching',
        'Table Management & Fast Token Print',
        'Kitchen Order Tickets (KOT) & Prep Notes',
        'Portion Modifiers (+Extra Cheese, +Dip, Spicy)',
        'Cash, Card, JazzCash & Khata Udhar Support',
        '80mm Thermal Receipt with Table/Token #',
      ],
    },
    PHARMACY: {
      id: 'PHARMACY',
      title: 'Pharmacy & Medical Store',
      urdu: 'فارمیسی اور میڈیکل اسٹور',
      price: 'Rs. 4,800',
      period: '/ month',
      desc: 'Engineered for retail pharmacies, medical stores, dispensaries, and health clinics.',
      features: [
        'Generic Formula & Strength Search Engine',
        'Batch Number Tracking & Thermal Expiry Date Print',
        '30-Day Near-Expiry Automatic Warning Alert',
        'Box, Strip & Loose Tablet Fraction Billing',
        'Universal Medicine Sales Return & Batch Restock',
        'Patient Khata Ledger & 1-Click WhatsApp Bills',
      ],
    },
    WHOLESALE: {
      id: 'WHOLESALE',
      title: 'Wholesale & FMCG Distribution',
      urdu: 'تھوک اور ڈسٹری بیوشن',
      price: 'Rs. 5,500',
      period: '/ month',
      desc: 'Engineered for FMCG agencies, food distributors, bulk traders, and carton dispatchers.',
      features: [
        'Carton, Pack & Piece Dynamic Math & Auto Unboxing',
        '1-Click Toggle: Wholesale Party Rate vs Retail Rate',
        'B2B Party Khata with Previous Balance on Bill',
        'Bilty #, Goods Transport & Gate Pass Tracker',
        'Area & Route-Wise Customer Ledger Filter',
        'Full Carton/Piece Sales Return & Stock Restore',
      ],
    },
  };

  // If already logged in, quick redirect button
  const handleGoToApp = () => {
    if (isSuperAdmin && !isImpersonating) {
      navigate('/super-admin');
    } else {
      navigate('/dashboard');
    }
  };

  // 1-Click Instant Demo Experience with specialized business module
  const handleLaunchDemo = async (moduleType = null) => {
    try {
      setIsDemoLoading(true);
      const modToUse = moduleType || activeDemoModule || 'GENERAL_STORE';
      localStorage.removeItem('impersonatingFrom');
      localStorage.setItem('naveedpos_business_type', modToUse);
      if (modToUse === 'FOOTWEAR') {
        await login('khan@naveedpos.com', 'admin123', 'FOOTWEAR');
      } else if (modToUse === 'GARMENTS') {
        await login('metro@naveedpos.com', 'admin123', 'GARMENTS');
      } else if (modToUse === 'PERFUME') {
        await login('trial@naveedpos.com', 'admin123', 'PERFUME');
      } else if (modToUse === 'COSMETICS') {
        await login('cosmetics@naveedpos.com', 'admin123', 'COSMETICS');
      } else if (modToUse === 'RESTAURANT_CAFE') {
        await login('cafe@naveedpos.com', 'admin123', 'RESTAURANT_CAFE');
      } else if (modToUse === 'PHARMACY') {
        await login('pharmacy@naveedpos.com', 'admin123', 'PHARMACY');
      } else if (modToUse === 'WHOLESALE') {
        await login('wholesale@naveedpos.com', 'admin123', 'WHOLESALE');
      } else {
        await login('admin@naveedpos.com', 'admin123', 'GENERAL_STORE');
      }
      navigate('/dashboard');
    } catch {
      // Fallback navigate to login
      navigate('/login');
    } finally {
      setIsDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200 selection:bg-emerald-500 selection:text-white">
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP GLOBAL NAVIGATION BAR                                 */}
      {/* ------------------------------------------------------------- */}
      <nav className="fixed top-0 left-0 right-0 z-50 w-full backdrop-blur-xl bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800/80 transition-colors shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group min-w-0 shrink">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform flex-shrink-0">
              <Store className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-base sm:text-xl font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                  Naveed<span className="text-emerald-500">POS</span>
                </span>
                <span className="hidden sm:inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                  Cloud SaaS
                </span>
              </div>
              <span className="hidden md:block text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
                Pakistan&apos;s Retail POS &amp; Smart Khata
              </span>
            </div>
          </Link>

          {/* Center Navigation Links (Desktop) */}
          <div className="hidden lg:flex items-center space-x-6 text-xs font-bold text-slate-600 dark:text-slate-300">
            <a href="#about" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              About Us
            </a>

            {/* Solutions ▾ Dropdown */}
            <div className="relative group">
              <a
                href="#solutions"
                className="hover:text-emerald-600 dark:hover:text-emerald-400 transition flex items-center space-x-1 py-2"
              >
                <span>Solutions</span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" />
              </a>

              <div className="absolute top-full -left-4 w-72 pt-2 hidden group-hover:block hover:block z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                <div className="p-2.5 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Retail Industry Solutions
                  </div>
                  <Link
                    to="/solutions/footwear"
                    className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <span className="text-xl">👟</span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">Footwear &amp; Shoe Mart</span>
                      <span className="text-[10px] text-slate-500 block">Sizes 6-11 run &amp; pair tracking</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/garments"
                    className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <span className="text-xl">👕</span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">Garments &amp; Boutique</span>
                      <span className="text-[10px] text-slate-500 block">Sizes S-XXL &amp; alteration notes</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/supermart"
                    className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <span className="text-xl">🛒</span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">Supermart &amp; Kiryana</span>
                      <span className="text-[10px] text-slate-500 block">Laser barcode &amp; loose scales</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/perfume"
                    className="flex items-center space-x-2.5 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <span className="text-xl">🧪</span>
                    <div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white block">Perfumery &amp; Attar</span>
                      <span className="text-[10px] text-slate-500 block">ML &amp; Tolas &amp; oil formulas</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/cosmetics"
                    className="flex items-center space-x-2.5 p-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-700 dark:text-pink-300 transition"
                  >
                    <span className="text-xl">💄</span>
                    <div>
                      <span className="text-xs font-bold text-pink-900 dark:text-pink-200 block flex items-center gap-1.5">
                        <span>Cosmetics &amp; Beauty POS</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-pink-500 text-white font-extrabold uppercase">New</span>
                      </span>
                      <span className="text-[10px] text-pink-600 dark:text-pink-400 block">Shade matrix &amp; universal return</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/restaurant"
                    className="flex items-center space-x-2.5 p-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-700 dark:text-orange-300 transition"
                  >
                    <span className="text-xl">🍔</span>
                    <div>
                      <span className="text-xs font-bold text-orange-900 dark:text-orange-200 block flex items-center gap-1.5">
                        <span>Restaurant &amp; Cafe POS</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-orange-500 text-white font-extrabold uppercase">New</span>
                      </span>
                      <span className="text-[10px] text-orange-600 dark:text-orange-400 block">Dine-in, takeaway &amp; KOT</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/pharmacy"
                    className="flex items-center space-x-2.5 p-2 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 transition"
                  >
                    <span className="text-xl">💊</span>
                    <div>
                      <span className="text-xs font-bold text-teal-900 dark:text-teal-200 block flex items-center gap-1.5">
                        <span>Pharmacy &amp; Medical POS</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-teal-500 text-white font-extrabold uppercase">New</span>
                      </span>
                      <span className="text-[10px] text-teal-600 dark:text-teal-400 block">Formula, batch &amp; expiry alerts</span>
                    </div>
                  </Link>
                  <Link
                    to="/solutions/wholesale"
                    className="flex items-center space-x-2.5 p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 transition"
                  >
                    <span className="text-xl">📦</span>
                    <div>
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block flex items-center gap-1.5">
                        <span>Wholesale &amp; Distribution POS</span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500 text-white font-extrabold uppercase">New</span>
                      </span>
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 block">Cartons, dual rates &amp; Bilty</span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            <a href="#features" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              Features
            </a>
            <a href="#pricing" className="hover:text-emerald-600 dark:hover:text-emerald-400 transition">
              Pricing Plans
            </a>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <ThemeToggle />

            {isAuthenticated ? (
              <button
                onClick={handleGoToApp}
                className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                {/* 1. Login / Sign In Button (compact on tablet+, available inside mobile drawer on small phones) */}
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-3 sm:px-4 py-2 text-xs font-bold rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700/80 items-center gap-1.5 whitespace-nowrap"
                  title="Sign In to Existing Store"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Login</span>
                </Link>

                {/* 2. Start 14-Day Free Trial Button */}
                <Link
                  to="/free-trial"
                  className="px-2.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/25 hover:shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center gap-1 sm:gap-1.5 active:scale-95 ring-1 ring-white/20 whitespace-nowrap"
                  title="Start 14-Day Free Trial (No Card Needed)"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-900 fill-amber-900/30 flex-shrink-0" />
                  <span>Free Trial</span>
                </Link>
              </>
            )}

            {/* Mobile & Tablet Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] flex items-center justify-center border border-slate-200 dark:border-slate-700/80 flex-shrink-0"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-emerald-500" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-3 max-h-[calc(100vh-3.5rem)] overflow-y-auto shadow-2xl">
            <div className="space-y-1">
              <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Navigation
              </div>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                About Us
              </a>
              <a
                href="#solutions"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Live Demo &amp; Modules
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Features
              </a>
              <a
                href="#pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Pricing Plans
              </a>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                Industry Solutions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <Link
                  to="/solutions/footwear"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  <span>👟</span>
                  <span>Footwear &amp; Shoe Mart</span>
                </Link>
                <Link
                  to="/solutions/garments"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  <span>👕</span>
                  <span>Garments &amp; Boutique</span>
                </Link>
                <Link
                  to="/solutions/supermart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  <span>🛒</span>
                  <span>Supermart &amp; Kiryana</span>
                </Link>
                <Link
                  to="/solutions/perfume"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  <span>🧪</span>
                  <span>Perfumery &amp; Attar</span>
                </Link>
                <Link
                  to="/solutions/cosmetics"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-pink-700 dark:text-pink-300 bg-pink-500/10 hover:bg-pink-500/20 rounded-xl"
                >
                  <span>💄</span>
                  <span>Cosmetics &amp; Beauty (New)</span>
                </Link>
                <Link
                  to="/solutions/restaurant"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-orange-700 dark:text-orange-300 bg-orange-500/10 hover:bg-orange-500/20 rounded-xl"
                >
                  <span>🍔</span>
                  <span>Restaurant &amp; Cafe (New)</span>
                </Link>
                <Link
                  to="/solutions/pharmacy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 rounded-xl"
                >
                  <span>💊</span>
                  <span>Pharmacy &amp; Medical Store (New)</span>
                </Link>
                <Link
                  to="/solutions/wholesale"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center space-x-2 px-3 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 rounded-xl"
                >
                  <span>📦</span>
                  <span>Wholesale &amp; Distribution (New)</span>
                </Link>
              </div>
            </div>

            {!isAuthenticated && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
                <Link
                  to="/free-trial"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs rounded-xl shadow-md text-center flex items-center justify-center space-x-1.5 min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4 text-amber-950" />
                  <span>Start 14-Day Free Trial</span>
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl text-center flex items-center justify-center space-x-1.5 min-h-[44px]"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Login to Store</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLaunchDemo();
                  }}
                  className="w-full py-2.5 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded-xl text-center flex items-center justify-center space-x-1.5 min-h-[44px]"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Test Live Demo Dashboard</span>
                </button>
              </div>
            )}
          </div>
        )}
      </nav>
      <div className="h-14 sm:h-16 shrink-0" aria-hidden="true" />

      {/* ------------------------------------------------------------- */}
      {/* 2. HERO SECTION WITH DUAL CTAS & URDU VALUE PROPOSITION      */}
      {/* ------------------------------------------------------------- */}
      <section className="relative overflow-hidden pt-8 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-24">
        {/* Glow ambient background effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] sm:w-[600px] h-[360px] sm:h-[600px] bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 sm:space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold max-w-full">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 flex-shrink-0" />
            <span>14-Day Free Trial • No Card Required • Instant Setup</span>
          </div>

          {/* Main Title */}
          <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Modern Pakistani Retail{' '}
            <span className="bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 bg-clip-text text-transparent">
              POS &amp; Smart Khata
            </span>{' '}
            Cloud Software
          </h1>

          {/* Urdu Tagline */}
          <p
            dir="rtl"
            className="text-sm sm:text-xl font-bold text-emerald-700 dark:text-emerald-400 max-w-2xl mx-auto font-sans leading-relaxed"
          >
            کاغذی کھاتہ، مسنگ اسٹاک اور مینوئل بلنگ کو خیرباد کہیں — کمپیوٹر، لیپ ٹاپ اور موبائل پر فوری چالو کریں
          </p>

          <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Engineered exclusively for Pakistani footwear boutiques, garments marts, pharmacies, restaurants, wholesale distributors, and general stores. Includes 80mm Urdu thermal invoices, WhatsApp receipts, and day-end cash drawer balancing.
          </p>

          {/* Dual Action Buttons: [ Start Free Trial ] & [ Store Login ] & [ Live Demo ] */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 pt-2 max-w-md sm:max-w-none mx-auto w-full">
            <Link
              to="/free-trial"
              className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 sm:py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/40 transition-all flex items-center space-x-2 active:scale-95 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-amber-900 flex-shrink-0" />
              <span>Create Store &amp; Start 14-Day Free Trial</span>
              <ArrowRight className="w-4 h-4 flex-shrink-0" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 sm:py-3.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm transition-all flex items-center space-x-2 active:scale-95 min-h-[44px]"
            >
              <Lock className="w-4 h-4 text-slate-500 dark:text-slate-400 flex-shrink-0" />
              <span>Sign In to Existing Store</span>
            </Link>

            <button
              type="button"
              onClick={() => handleLaunchDemo()}
              disabled={isDemoLoading}
              className="w-full sm:w-auto justify-center px-5 py-3 sm:py-3.5 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs sm:text-sm rounded-xl border border-indigo-200 dark:border-indigo-800 transition-all flex items-center space-x-2 active:scale-95 min-h-[44px]"
              title="Test Live Demo Dashboard with 1-Click"
            >
              <Play className="w-3.5 h-3.5 fill-indigo-600 dark:fill-indigo-400 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
              <span>{isDemoLoading ? 'Launching Demo...' : '⚡ Test Live Demo Dashboard'}</span>
            </button>
          </div>

          {/* Trust Chips */}
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-6 pt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              100% Offline Resilience
            </span>
            <span className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              80mm Urdu Thermal Printing
            </span>
            <span className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              8 Specialized Business Modules
            </span>
            <span className="flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              Pakistani Banknotes Day-End Audit
            </span>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 2. ABOUT US: BUILT FOR PAKISTANI RETAILERS                   */}
      {/* ------------------------------------------------------------- */}
      <section id="about" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="rounded-3xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              About NaveedPOS Cloud SaaS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Engineered Exclusively for Pakistani High-Velocity Retail &amp; Smart Khata
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
              NaveedPOS is Pakistan&apos;s leading Multi-Tenant Cloud Point of Sale and Digital Khata platform. Designed to eliminate ledger disputes and inventory guesswork, NaveedPOS natively supports bilingual Urdu/English workflows, 80mm thermal receipt printing, JazzCash/EasyPaisa/Raast payments, and 1-tap WhatsApp bill sharing and payment reminders.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-slate-100 dark:border-slate-700/60">
            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                🇵🇰
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">100% Localized for Pakistan</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pre-configured with Pakistani rupee (PKR), Urdu terms (نقد, ادھار, وصولی), and local payment rails.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                📱
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Smart Khata &amp; WhatsApp</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track customer receivables, set credit limits, and send polite automated payment reminder slips via WhatsApp.
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                ⚡
              </div>
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Zero Installation Cloud SaaS</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Runs instantly in your web browser, tablet, or mobile phone. Your store data is backed up safely to the cloud.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 3. MULTI-INDUSTRY SOLUTIONS & LIVE DEMO SHOWCASE             */}
      {/* ------------------------------------------------------------- */}
      <section id="solutions" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 shadow-2xl p-4 sm:p-8 backdrop-blur-xl space-y-5 sm:space-y-6">
          {/* Business Module Interactive Switcher Tabs on Landing Showcase */}
          <div className="space-y-2 pb-1">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Explore Dedicated Dashboard for Your Business Type:
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                100% Specialized Layout, Metrics &amp; Workflows
              </span>
            </div>

            <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-2 pb-2 sm:pb-0 -mx-1 sm:mx-0 px-1 sm:px-0">
              {[
                { id: 'FOOTWEAR', label: 'Footwear Mart', icon: '👟', urdu: 'جوتے اور چپل', badge: 'Sizes 6-11' },
                { id: 'GARMENTS', label: 'Garments & Boutique', icon: '👕', urdu: 'کپڑے اور ملبوسات', badge: 'Sizes S-XXL' },
                { id: 'GENERAL_STORE', label: 'Supermart & Kiryana', icon: '🛒', urdu: 'کریانہ اور جنرل اسٹور', badge: 'FMCG / Loose KG' },
                { id: 'PERFUME', label: 'Perfumery & Attar', icon: '🧪', urdu: 'عطر اور پرفیوم', badge: 'ML & Tolas' },
                { id: 'COSMETICS', label: 'Cosmetics & Beauty', icon: '💄', urdu: 'کاسمیٹکس اور بیوٹی', badge: 'Shades & Vol' },
                { id: 'RESTAURANT_CAFE', label: 'Restaurant & Cafe', icon: '🍔', urdu: 'ریسٹورنٹ اور کیفے', badge: 'Dine-In/KOT' },
                { id: 'PHARMACY', label: 'Pharmacy & Medical', icon: '💊', urdu: 'فارمیسی اور ادویات', badge: 'Formula/Batch' },
                { id: 'WHOLESALE', label: 'Wholesale & B2B', icon: '📦', urdu: 'تھوک اور ڈسٹری بیوشن', badge: 'Carton/Bilty' },
              ].map((m) => {
                const isSel = activeDemoModule === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveDemoModule(m.id)}
                    className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] flex-shrink-0 snap-start min-w-[165px] sm:min-w-0 ${
                      isSel
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-emerald-500 shadow-md ring-2 ring-emerald-500/30'
                        : 'bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-xl sm:text-2xl flex-shrink-0">{m.icon}</span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold block truncate">{m.label}</span>
                        <span className="text-[10px] opacity-80 block truncate font-sans">{m.urdu}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top Bar of the Mock Dashboard */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500" />
                <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-400 truncate">
                NaveedPOS • {activeDemoModule === 'FOOTWEAR' ? 'Footwear Mart (Peshawari & Leather Shoes)' : activeDemoModule === 'GARMENTS' ? 'Khaadi Boutique & Garments Mart' : activeDemoModule === 'PERFUME' ? 'Al-Haramain Attar & Fragrance House' : activeDemoModule === 'COSMETICS' ? 'Glamour Cosmetics & Beauty Studio' : activeDemoModule === 'RESTAURANT_CAFE' ? 'Lahori Shinwari Karahi & Cafe' : activeDemoModule === 'PHARMACY' ? 'Al-Shifa Pharmacy & Medical Store' : activeDemoModule === 'WHOLESALE' ? 'Madina Wholesale & FMCG Distribution' : 'Supermarket & Cash & Carry'} (Trial Active)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                🟢 Live Module Active
              </span>
              <Link
                to={`/free-trial?industry=${activeDemoModule}`}
                className="w-full sm:w-auto justify-center text-xs font-black px-3 py-2 sm:py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 rounded-lg hover:brightness-105 transition shadow-sm flex items-center space-x-1"
                title={`Start 14-day free trial for ${INDUSTRY_PLANS[activeDemoModule]?.title || 'this industry'}`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-900 flex-shrink-0" />
                <span className="truncate">Start {INDUSTRY_PLANS[activeDemoModule]?.title || 'Industry'} Trial ➔</span>
              </Link>
              <button
                type="button"
                onClick={() => handleLaunchDemo(activeDemoModule)}
                disabled={isDemoLoading}
                className="w-full sm:w-auto justify-center text-xs font-bold px-3 py-2 sm:py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition shadow-sm flex items-center space-x-1"
              >
                <span>⚡ Quick Demo</span>
              </button>
            </div>
          </div>

          {/* Module-Tailored 4 KPI Stat Cards */}
          {activeDemoModule === 'FOOTWEAR' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Pairs Sold Today (جوڑے)</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white">129 Pairs</div>
                <div className="text-[11px] font-bold text-emerald-600">Rs. 367,650 Gross</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Core Hot Size (سب سے تیز)</span>
                <div className="text-2xl font-black text-amber-600">Size 8 &amp; 9</div>
                <div className="text-[11px] text-slate-500">67% of customer demand</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Broken Size Runs (نامکمل)</span>
                <div className="text-2xl font-black text-rose-600">3 Models</div>
                <div className="text-[11px] text-rose-500">Restock core sizes needed</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Pairs in Shelf Stock</span>
                <div className="text-2xl font-black text-indigo-600">480 Pairs</div>
                <div className="text-[11px] text-indigo-600 font-bold">Estimated Cost: Rs. 840,000</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'GARMENTS' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Apparel Pieces Sold</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white">178 Pieces</div>
                <div className="text-[11px] font-bold text-emerald-600">Avg Rs. 4,100 per suit</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Dominant Sizes</span>
                <div className="text-2xl font-black text-emerald-600">Medium &amp; Large</div>
                <div className="text-[11px] text-slate-500">62% of fashion demand</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Pending Alterations (ٹیلرنگ)</span>
                <div className="text-2xl font-black text-amber-600">5 Fits</div>
                <div className="text-[11px] text-amber-600 font-bold">2 ready for customer pickup</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Summer Lawn Collection</span>
                <div className="text-2xl font-black text-purple-600">Rs. 729,000</div>
                <div className="text-[11px] text-purple-600 font-bold">33% gross profit margin</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'GENERAL_STORE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Checkout Invoices (بلز)</span>
                <div className="text-2xl font-black text-slate-900 dark:text-white">348 Bills</div>
                <div className="text-[11px] font-bold text-emerald-600">Peak: 6:00 PM – 9:00 PM</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Loose Weight Sales (کلو)</span>
                <div className="text-2xl font-black text-cyan-600">420 KG Sold</div>
                <div className="text-[11px] text-slate-500">Sugar, Atta &amp; Daal</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Expiry Alert (&lt;30 days)</span>
                <div className="text-2xl font-black text-rose-600">3 Items</div>
                <div className="text-[11px] text-rose-500">Dairy &amp; Bread alerts</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Wholesale Cartons</span>
                <div className="text-2xl font-black text-indigo-600">64 Cartons</div>
                <div className="text-[11px] text-indigo-600 font-bold">Unboxed for retail shelves</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'PERFUME' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Volume Dispensed (ملی لیٹر)</span>
                <div className="text-2xl font-black text-purple-600">1,260 ML</div>
                <div className="text-[11px] font-bold text-purple-600">Equivalent to 44 Tolas</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Top Fragrance Note</span>
                <div className="text-2xl font-black text-amber-600">Dehn Al Oud</div>
                <div className="text-[11px] text-slate-500">36% of daily fragrance sales</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Tester Conversion Ratio</span>
                <div className="text-2xl font-black text-emerald-600">35.6%</div>
                <div className="text-[11px] text-slate-500">1 in 3 tester sprays converts</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Custom Blends Mixed</span>
                <div className="text-2xl font-black text-pink-600">18 Blends</div>
                <div className="text-[11px] text-pink-600 font-bold">Pure oil formulas bottled</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'COSMETICS' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Cosmetic Units Sold</span>
                <div className="text-2xl font-black text-pink-600">214 Units</div>
                <div className="text-[11px] font-bold text-emerald-600">Rs. 284,500 Gross</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Top Foundation Shade</span>
                <div className="text-2xl font-black text-amber-600">Shade 128 / Ivory</div>
                <div className="text-[11px] text-slate-500">42% of base makeup sales</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Universal Return &amp; Exchange</span>
                <div className="text-2xl font-black text-indigo-600">Zero Leakage</div>
                <div className="text-[11px] text-indigo-600 font-bold">Auto shade swap &amp; restock</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Skincare &amp; Serums</span>
                <div className="text-2xl font-black text-purple-600">Rs. 142,000</div>
                <div className="text-[11px] text-purple-600 font-bold">48% net profit margin</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'RESTAURANT_CAFE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Orders Served Today</span>
                <div className="text-2xl font-black text-orange-600">186 Orders</div>
                <div className="text-[11px] font-bold text-emerald-600">Rs. 194,200 Gross</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Active Tables (Dine-In)</span>
                <div className="text-2xl font-black text-amber-600">14 Tables</div>
                <div className="text-[11px] text-slate-500">Avg 22 min turnover</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Top Selling Item</span>
                <div className="text-2xl font-black text-indigo-600">Shinwari Karahi</div>
                <div className="text-[11px] text-indigo-600 font-bold">48 Half/Full portions</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Takeaway &amp; Delivery</span>
                <div className="text-2xl font-black text-emerald-600">72 Tokens</div>
                <div className="text-[11px] text-emerald-600 font-bold">Fast counter tokens</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'PHARMACY' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Rx Prescriptions Today</span>
                <div className="text-2xl font-black text-cyan-600">148 Rx Bills</div>
                <div className="text-[11px] font-bold text-emerald-600">Rs. 162,400 Dispensed</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Expired Batch Control</span>
                <div className="text-2xl font-black text-rose-600">Strict Block</div>
                <div className="text-[11px] text-rose-500 font-bold">Prevents expired lot sales</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Salt &amp; Substitute Match</span>
                <div className="text-2xl font-black text-indigo-600">100% Linked</div>
                <div className="text-[11px] text-indigo-600 font-bold">Paracetamol, Amoxicillin, Risek</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Pack Unit Flexibility</span>
                <div className="text-2xl font-black text-emerald-600">Box / Strip / Tab</div>
                <div className="text-[11px] text-emerald-600 font-bold">Automatic tablet fraction math</div>
              </div>
            </div>
          )}

          {activeDemoModule === 'WHOLESALE' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Master Cartons Dispatched</span>
                <div className="text-2xl font-black text-amber-600">54 Cartons</div>
                <div className="text-[11px] font-bold text-emerald-600">Rs. 648,000 B2B Volume</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Active Bilties &amp; Adda</span>
                <div className="text-2xl font-black text-indigo-600">12 Gate Passes</div>
                <div className="text-[11px] text-slate-500">Lahore • Peshawar • Multan</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Party Rate Toggle</span>
                <div className="text-2xl font-black text-emerald-600">Carton / Piece</div>
                <div className="text-[11px] text-emerald-600 font-bold">Wholesale vs Retail MRP</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="text-xs text-slate-500 font-bold block">Dealer Credit Khata</span>
                <div className="text-2xl font-black text-rose-600">28 Parties</div>
                <div className="text-[11px] text-rose-500 font-bold">Previous balance printed on bill</div>
              </div>
            </div>
          )}

          {/* Lower Two Columns: Recent Orders & Khata Balance */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
            {/* Live Terminal Recent Sales */}
            <div className="lg:col-span-7 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Recent POS Billing Invoices
                </span>
                <span className="text-[11px] font-mono text-slate-500">Auto-Refreshed</span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white block truncate">#POS-1049 • Cash Sale</span>
                    <span className="block text-[11px] text-slate-500 truncate">Men Leather Oxford (Size 9) x 1</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-black text-emerald-600 text-sm">Rs. 4,500</span>
                    <span className="block text-[10px] text-slate-400">2 mins ago</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white block truncate">#POS-1048 • Khata Udhar</span>
                    <span className="block text-[11px] text-slate-500 truncate">Tariq Khan • Stitched Kurta (L) x 2</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-black text-amber-600 text-sm">Rs. 6,200</span>
                    <span className="block text-[10px] text-slate-400">8 mins ago</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 dark:text-white block truncate">#POS-1047 • JazzCash Wallet</span>
                    <span className="block text-[11px] text-slate-500 truncate">Khaadi Lawn 3pc x 1</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-black text-purple-600 text-sm">Rs. 3,850</span>
                    <span className="block text-[10px] text-slate-400">15 mins ago</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Khata Ledger & Cash Reconciliation Column */}
            <div className="lg:col-span-5 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200 dark:border-slate-800/80 space-y-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                Khata &amp; Day-End Sham Ka Hisaab
              </span>
              <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Market Udhar Receivable:</span>
                  <span className="font-black text-amber-600 flex-shrink-0">Rs. 184,500</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Opening Register Cash:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300 flex-shrink-0">Rs. 5,000</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Cash Expenses (Chaye / Bill):</span>
                  <span className="font-bold text-rose-600 flex-shrink-0">- Rs. 1,450</span>
                </div>
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs font-black">
                  <span>Physical Cash in Drawer:</span>
                  <span className="text-emerald-600 flex-shrink-0">Rs. 116,150</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>Want to see this in your own shop?</span>
                <Link
                  to="/free-trial"
                  className="font-bold underline hover:text-emerald-950 dark:hover:text-emerald-100 whitespace-nowrap"
                >
                  Start Free Trial →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 4. FOUR SPECIALIZED PAKISTANI RETAIL MODULES                 */}
      {/* ------------------------------------------------------------- */}
      <section id="features" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Engineered for Pakistani Retail Realities
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Unlike foreign POS systems that require expensive hardware and complex setup, NaveedPOS is tailored to the exact workflow of Pakistani shopkeepers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* 1. POS Terminal */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShoppingCart className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              POS Billing Counter
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Superfast barcode scanning, touch screen pills, keyboard shortcuts (F2, F4), and 80mm thermal receipts with 0% tax support.
            </p>
          </div>

          {/* 2. Khata & Udhar */}
          <div id="khata" className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Smart Customer Khata
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Eliminate lost notebooks. Track Udhar, credit limits, and send 1-click WhatsApp bill slips with recovery payment reminders.
            </p>
          </div>

          {/* 3. Multi-Industry Inventory */}
          <div id="inventory" className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Size &amp; Color Variants
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Full variant matrix for Footwear (Sizes 6-11), Garments (S/M/L/XL), and Marts. Built-in barcode label printing and zero-product safety.
            </p>
          </div>

          {/* 4. Sham Ka Hisaab */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-all space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Day-End Cash Audit
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Pakistani banknote counter (Rs. 5000 down to Rs. 10 coins). Instantly matches counted cash against cash sales, wasooli, and daily expenses.
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 5. TRANSPARENT PRICING PLANS (FREE TRIAL VS PAID)             */}
      {/* ------------------------------------------------------------- */}
      <section id="pricing" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8 sm:space-y-12">
        <div className="text-center space-y-3 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold">
            <DollarSign className="w-3.5 h-3.5" />
            <span>Honest Pakistani Rupee Pricing</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Start Free. Upgrade As Your Business Grows.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            No credit card needed to begin. Pay via JazzCash, EasyPaisa, or direct bank transfer when you&apos;re ready.
          </p>
        </div>

        {/* Industry Plan Switcher Tabs */}
        <div className="flex flex-col items-center space-y-2 w-full">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
            Select Your Industry for Customized Modules &amp; Pricing:
          </span>
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory sm:flex-wrap items-center sm:justify-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 w-full sm:w-auto max-w-full">
            {[
              { id: 'FOOTWEAR', label: 'Shoes / Footwear', icon: '👟' },
              { id: 'GARMENTS', label: 'Garments & Boutique', icon: '👕' },
              { id: 'GENERAL_STORE', label: 'Supermart & Kiryana', icon: '🛒' },
              { id: 'PERFUME', label: 'Perfumery & Attar', icon: '🧴' },
              { id: 'COSMETICS', label: 'Cosmetics & Beauty', icon: '💄' },
              { id: 'RESTAURANT_CAFE', label: 'Restaurant & Cafe', icon: '🍔' },
              { id: 'PHARMACY', label: 'Pharmacy & Medical', icon: '💊' },
              { id: 'WHOLESALE', label: 'Wholesale & B2B', icon: '📦' },
            ].map((p) => {
              const active = pricingModule === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPricingModule(p.id)}
                  className={`px-3 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 whitespace-nowrap flex-shrink-0 snap-start min-h-[40px] ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-black'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{p.icon}</span>
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
          {/* Card 1: 14-Day Free Trial */}
          <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-slate-800/60 border-2 border-emerald-500/40 shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Full-Access Evaluation
                </span>
                <span className="bg-emerald-500 text-slate-950 font-black text-[10px] uppercase px-2.5 py-1 rounded-full">
                  Recommended
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                14-Day Free Trial
              </h3>
              <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                <span className="text-3xl sm:text-4xl font-black">Rs. 0</span>
                <span className="text-xs text-slate-500">/ 14 days</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Experience the full power of NaveedPOS in your live store with zero financial commitment.
              </p>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Unlimited POS Counter Billing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Full Customer Khata &amp; Wasooli</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>80mm Urdu Thermal Receipt Printing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Size &amp; Color Variants Catalog</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Instant Setup (Takes 60 seconds)</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <Link
                to={`/free-trial?industry=${activeDemoModule}`}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-1.5 active:scale-95 min-h-[44px]"
              >
                <span>Start 14-Day Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Card 2: Specialized Industry Plan */}
          {(() => {
            const plan = INDUSTRY_PLANS[pricingModule] || INDUSTRY_PLANS.FOOTWEAR;
            return (
              <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-slate-800/60 border-2 border-indigo-500/40 shadow-xl flex flex-col justify-between relative overflow-hidden">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {plan.urdu}
                    </span>
                    <span className="bg-indigo-500 text-white font-black text-[10px] uppercase px-2.5 py-1 rounded-full">
                      Industry Tailored
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {plan.title}
                  </h3>
                  <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                    <span className="text-3xl sm:text-4xl font-black">{plan.price}</span>
                    <span className="text-xs text-slate-500">{plan.period}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {plan.desc}
                  </p>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {(plan?.features || []).map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6">
                  <Link
                    to={`/free-trial?industry=${plan.id}`}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-1.5 active:scale-95 min-h-[44px]"
                  >
                    <span>Choose {plan.title}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })()}

          {/* Card 3: Premium / Mart Plan */}
          <div className="p-5 sm:p-8 rounded-3xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Multi-Counter Marts
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                Enterprise Mart
              </h3>
              <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                <span className="text-3xl sm:text-4xl font-black">Rs. 5,500</span>
                <span className="text-xs text-slate-500">/ month</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Built for busy superstores, departmental marts, and multi-staff counters.
              </p>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Multi-Cashier Counters &amp; RBAC</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Day-End Banknote Cash Drawer Audit</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Supplier Ledger &amp; Purchase Orders</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Live Platform Telemetry &amp; Alerts</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>Priority 24/7 Phone &amp; WhatsApp Support</span>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <Link
                to="/free-trial?industry=GENERAL_STORE"
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center space-x-1.5 active:scale-95 min-h-[44px]"
              >
                <span>Choose Enterprise</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 6. CALL TO ACTION FOOTER BANNER                               */}
      {/* ------------------------------------------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 text-white p-6 sm:p-12 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-xl sm:text-3xl font-black tracking-tight">
              Ready to modernise your retail store?
            </h2>
            <p className="text-sm text-emerald-100 leading-relaxed font-sans">
              شروع کریں 14 دن کا مفت ٹرائل بغیر کسی کارڈ کے — چند منٹوں میں اپنا اسٹور چالو کریں۔
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 flex-shrink-0 w-full md:w-auto">
            <Link
              to="/free-trial"
              className="w-full sm:w-auto text-center px-6 py-3.5 bg-white text-slate-950 font-black text-sm rounded-xl shadow-lg hover:bg-slate-100 transition-all active:scale-95 min-h-[44px] flex items-center justify-center"
            >
              Start 14-Day Free Trial
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto text-center px-6 py-3.5 bg-slate-950/30 hover:bg-slate-950/50 text-white font-bold text-sm rounded-xl border border-white/20 transition-all active:scale-95 min-h-[44px] flex items-center justify-center"
            >
              Store Login
            </Link>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- */}
      {/* 7. FOOTER                                                     */}
      {/* ------------------------------------------------------------- */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-8 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-bold text-slate-800 dark:text-slate-200">NaveedPOS</span>
            <span>• Pakistan&apos;s #1 Retail POS &amp; Smart Khata Cloud SaaS</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
            <Link to="/login" className="hover:text-emerald-600 transition">Store Login</Link>
            <Link to="/free-trial" className="hover:text-emerald-600 transition">Free Trial</Link>
            <Link to="/super-admin-login" className="hover:text-indigo-500 transition">Super Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingDashboardPage;
