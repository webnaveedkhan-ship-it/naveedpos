import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { analyticsService, reportService } from '../services/api';
import { cacheDashboardMetrics, getOfflineDashboardMetrics } from '../utils/offlineDb';
import { getSafeImageUrl, handleImageError, OFFLINE_FALLBACK_IMAGE } from '../utils/offlineImage';
import { formatCurrency, CURRENCY_SYMBOL } from '../utils/currency';
import StatCard from '../components/common/StatCard';
import PeriodSelector from '../components/dashboard/PeriodSelector';
import LowStockAlertWidget from '../components/dashboard/LowStockAlertWidget';
import HourlySalesVelocityCard from '../components/dashboard/HourlySalesVelocityCard';
import SevenDaySalesProfitChart from '../components/dashboard/SevenDaySalesProfitChart';
import CashDrawerModal from '../components/pos/CashDrawerModal';
import FootwearDashboard from '../components/dashboard/modules/FootwearDashboard';
import GarmentsDashboard from '../components/dashboard/modules/GarmentsDashboard';
import SupermartDashboard from '../components/dashboard/modules/SupermartDashboard';
import PerfumeDashboard from '../components/dashboard/modules/PerfumeDashboard';
import CosmeticsDashboard from '../components/dashboard/modules/CosmeticsDashboard';
import RestaurantDashboard from '../components/dashboard/modules/RestaurantDashboard';
import PharmacyDashboard from '../components/dashboard/modules/PharmacyDashboard';
import WholesaleDashboard from '../components/dashboard/modules/WholesaleDashboard';
import {
  KpiCardsSkeleton,
  ChartSkeleton,
  TopProductsSkeleton,
  TableSkeleton,
} from '../components/dashboard/DashboardSkeleton';
import {
  TrendingUp,
  Banknote,
  BookOpen,
  AlertTriangle,
  ShoppingCart,
  PlusCircle,
  ArrowRight,
  Receipt,
  Package,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Zap,
  BarChart3,
  DollarSign,
  ArrowDownRight,
  Percent,
  Download,
  CreditCard,
  Wallet,
  Clock,
  CheckCircle2,
  Calculator,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

const itemVariants = {
  hidden: { y: 12, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const DashboardPage = () => {
  const { user, tenantPlan, businessType, switchBusinessType } = useAuth();
  const navigate = useNavigate();

  const [activeModule, setActiveModule] = useState(() => {
    return businessType || user?.businessType || localStorage.getItem('naveedpos_business_type') || 'GENERAL_STORE';
  });

  useEffect(() => {
    if (businessType && businessType !== activeModule) {
      setActiveModule(businessType);
    }
  }, [businessType]);

  // Active reporting period state: 'today' | 'this_week' | 'this_month' | 'custom'
  const [activePeriod, setActivePeriod] = useState('today');
  const [customDates, setCustomDates] = useState({
    startDate: '',
    endDate: '',
  });
  const [isCashDrawerOpen, setIsCashDrawerOpen] = useState(false);

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date());
  const tenantId = user?.tenantId || user?._id || localStorage.getItem('naveedpos_tenant_id') || 'default_store';

  // Synchronized multi-period fetcher (with full offline aggregation support)
  const fetchDashboardData = useCallback(
    async (periodToFetch, customRange = null) => {
      try {
        setIsRefreshing(true);
        const params = {
          period: periodToFetch,
        };

        if (periodToFetch === 'custom') {
          const start = customRange?.startDate || customDates.startDate;
          const end = customRange?.endDate || customDates.endDate;
          if (start) params.startDate = start;
          if (end) params.endDate = end;
        }

        // Direct offline calculation if internet is disconnected
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          const offlineMetrics = await getOfflineDashboardMetrics(tenantId, periodToFetch);
          if (offlineMetrics) {
            setData(offlineMetrics);
            setLastSyncedAt(new Date());
          }
          return;
        }

        try {
          const res = await reportService.getDashboardMetrics(params);
          if (res?.data?.success) {
            // Cache server metrics in IndexedDB
            await cacheDashboardMetrics(tenantId, periodToFetch, res.data);

            // Also merge any pending offline orders that haven't synced yet
            const mergedWithOffline = await getOfflineDashboardMetrics(tenantId, periodToFetch);
            setData(mergedWithOffline || res.data);
            setLastSyncedAt(new Date());
            return;
          }
        } catch (netErr) {
          console.warn('Network issue fetching dashboard metrics, loading offline engine:', netErr);
        }

        // Fallback to offline metrics calculation
        const fallbackMetrics = await getOfflineDashboardMetrics(tenantId, periodToFetch);
        if (fallbackMetrics) {
          setData(fallbackMetrics);
          setLastSyncedAt(new Date());
        }
      } catch (err) {
        console.error('Failed to sync dashboard metrics:', err);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [customDates, tenantId]
  );

  // Initial load and whenever period changes
  useEffect(() => {
    fetchDashboardData(activePeriod);
  }, [activePeriod, fetchDashboardData]);

  // Real-time synchronization when a new POS sale, expense, or Khata entry is recorded
  useEffect(() => {
    const handleSync = () => {
      fetchDashboardData(activePeriod);
    };

    window.addEventListener('sale-completed', handleSync);
    window.addEventListener('pos-sale-completed', handleSync);
    window.addEventListener('order-completed', handleSync);
    window.addEventListener('dashboard-refresh', handleSync);
    window.addEventListener('offline-queue-changed', handleSync);
    window.addEventListener('online', handleSync);
    window.addEventListener('offline', handleSync);
    window.addEventListener('expense-added', handleSync);
    window.addEventListener('expense-updated', handleSync);
    window.addEventListener('khata-updated', handleSync);
    window.addEventListener('inventory-updated', handleSync);
    window.addEventListener('focus', handleSync);

    const interval = setInterval(() => {
      fetchDashboardData(activePeriod);
    }, 15000); // 15s live auto-update interval

    return () => {
      window.removeEventListener('sale-completed', handleSync);
      window.removeEventListener('pos-sale-completed', handleSync);
      window.removeEventListener('order-completed', handleSync);
      window.removeEventListener('dashboard-refresh', handleSync);
      window.removeEventListener('offline-queue-changed', handleSync);
      window.removeEventListener('online', handleSync);
      window.removeEventListener('offline', handleSync);
      window.removeEventListener('expense-added', handleSync);
      window.removeEventListener('expense-updated', handleSync);
      window.removeEventListener('khata-updated', handleSync);
      window.removeEventListener('inventory-updated', handleSync);
      window.removeEventListener('focus', handleSync);
      clearInterval(interval);
    };
  }, [activePeriod, fetchDashboardData]);

  // Handle period toggle from Segmented Control
  const handlePeriodChange = (newPeriod, optionalCustomRange = null) => {
    setActivePeriod(newPeriod);
    if (optionalCustomRange) {
      setCustomDates(optionalCustomRange);
      fetchDashboardData(newPeriod, optionalCustomRange);
    }
  };

  // CSV Export for active period
  const handleExportCsv = () => {
    const ordersToExport = data?.recentOrders || [];
    if (ordersToExport.length === 0) {
      alert(`No transactions found for ${data?.periodLabel || 'this period'}.`);
      return;
    }

    const headers = [
      'Order Number',
      'Date & Time',
      'Customer',
      'Payment Method',
      'Items Count',
      'Subtotal (Rs)',
      'Discount (Rs)',
      'Total Amount (Rs)',
      'Net Profit (Rs)',
      'Margin (%)',
    ];

    const rows = ordersToExport.map((o) => [
      `"${o.orderNumber}"`,
      `"${new Date(o.createdAt).toLocaleString('en-PK')}"`,
      `"${(o.customerName || 'Walk-in Customer').replace(/"/g, '""')}"`,
      `"${o.paymentMethod || 'CASH'}"`,
      o.itemsCount || 1,
      o.subtotal || o.grandTotal,
      o.discountAmount || 0,
      o.grandTotal || o.total,
      o.netProfit || 0,
      o.profitMargin || 0,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `naveedpos-${activePeriod}-report-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isTrial =
    tenantPlan === 'trial' ||
    user?.tenantStatus === 'trial' ||
    user?.tenantPlan === 'trial' ||
    user?.plan === 'trial' ||
    user?.plan === 'TRIAL' ||
    !user?.plan;

  const remainingDays = (() => {
    const expiresAt = user?.subscriptionExpiresAt || user?.trialEndsAt;
    if (expiresAt) {
      const diff = new Date(expiresAt).getTime() - Date.now();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
      return days > 0 ? days : 0;
    }
    return user?.daysRemaining ?? 14;
  })();

  const [restockToast, setRestockToast] = useState(null);

  const scrollToLowStock = () => {
    const el = document.getElementById('low-stock-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.add('ring-2', 'ring-amber-500');
      setTimeout(() => {
        el.classList.remove('ring-2', 'ring-amber-500');
      }, 2000);
    }
  };

  const handleRestockSuccess = (updatedProduct, quantityAdded) => {
    if (!updatedProduct) return;
    setData((prev) => {
      if (!prev) return prev;
      const currentList = Array.isArray(prev.lowStockProducts) ? prev.lowStockProducts : [];
      const threshold = Number(
        updatedProduct?.lowStockAlert || updatedProduct?.lowStockThreshold || 5
      );
      const newStock = Number(updatedProduct?.stockQuantity || 0);

      let nextList;
      if (newStock > threshold) {
        // Product is now safely above reorder threshold, remove from critical alert list
        nextList = currentList.filter((p) => p && p._id !== updatedProduct._id);
      } else {
        // Still low stock, but with updated quantity and wholesale cost
        nextList = currentList
          .map((p) => (p && p._id === updatedProduct._id ? { ...p, ...updatedProduct } : p))
          .filter(Boolean)
          .sort((a, b) => Number(a?.stockQuantity || 0) - Number(b?.stockQuantity || 0));
      }

      return {
        ...prev,
        lowStockProducts: nextList,
        summary: {
          ...prev.summary,
          lowStockCount: nextList.length,
        },
      };
    });

    if (updatedProduct?.title) {
      setRestockToast({
        title: updatedProduct.title,
        quantityAdded: quantityAdded || 0,
        newStock: updatedProduct.stockQuantity ?? 0,
      });

      setTimeout(() => {
        setRestockToast(null);
      }, 4500);
    }
  };

  const {
    summary = {},
    paymentBreakdown = [],
    timeseries = [],
    sevenDayTrend = [],
    topSellingProducts = [],
    recentOrders = [],
    lowStockProducts = [],
    periodLabel = 'Today',
  } = data || {};

  // Safe Fallback for stats & summary data:
  const stats = data?.stats || data?.summary || summary || {};
  const statsData = stats || {};
  const cashSales = statsData.cashSales ?? statsData.cashCollected ?? statsData.totalSales ?? 0;
  const udharGiven = statsData.udharGiven ?? statsData.khataUdharGiven ?? statsData.totalUdhar ?? 0;
  const netProfit = statsData.netProfit ?? 0;
  const totalReceivable = statsData.totalReceivable ?? statsData.totalMarketDebt ?? statsData.marketUdhar ?? 0;

  const safeLowStockProducts = (Array.isArray(lowStockProducts)
    ? lowStockProducts
    : Array.isArray(data?.products)
    ? data.products
    : []).filter(Boolean);

  const safeRecentOrders = Array.isArray(recentOrders) && recentOrders.length > 0
    ? recentOrders
    : Array.isArray(data?.orders)
    ? data.orders
    : [];

  const safeTimeseries = Array.isArray(timeseries) ? timeseries : [];
  const safeSevenDayTrend = Array.isArray(sevenDayTrend) && sevenDayTrend.length > 0
    ? sevenDayTrend
    : Array.isArray(data?.sevenDayTrend)
    ? data.sevenDayTrend
    : [];
  const safeTopSellingProducts = Array.isArray(topSellingProducts) ? topSellingProducts : [];

  const lowStockCount =
    statsData.lowStockCount !== undefined
      ? statsData.lowStockCount
      : safeLowStockProducts.length;

  const growth = statsData.revenueGrowthPercent !== undefined ? statsData.revenueGrowthPercent : 0;
  const isPositiveGrowth = growth >= 0;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 p-4 sm:p-6 overflow-y-auto overflow-x-hidden bg-slate-50 dark:bg-slate-950 space-y-6"
    >
      {/* Restock Success Notification Toast */}
      {restockToast && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="p-4 bg-emerald-600 text-white rounded-2xl shadow-lg flex items-center justify-between gap-3 border border-emerald-500"
        >
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h5 className="font-extrabold text-sm tracking-tight">
                Inventory Restocked Successfully!
              </h5>
              <p className="text-xs text-white/90">
                Added +{restockToast.quantityAdded} units to &quot;{restockToast.title}&quot;. New total stock: {restockToast.newStock} units.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRestockToast(null)}
            className="px-3 py-1 bg-white/20 hover:bg-white/30 text-xs font-bold rounded-lg transition"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {/* 14-Day Free Trial / Subscription Countdown Banner */}
      {(isTrial || (user?.daysRemaining !== undefined && user.daysRemaining <= 14)) && (
        <motion.div
          variants={itemVariants}
          className="p-4 bg-gradient-to-r from-brand-600 via-purple-600 to-indigo-700 text-white rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-1.5">
                <span>{isTrial ? '14-Day Free Trial Active' : 'Subscription Alert'}</span>
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase">
                  {remainingDays} Days Left
                </span>
              </h4>
              <p className="text-xs text-white/80 mt-0.5">
                Enjoy full unmetered POS counter billing, reports & Khata ledger access.
              </p>
            </div>
          </div>
          <Link
            to="/settings/billing"
            className="px-4 py-2 bg-white text-slate-900 hover:bg-slate-100 font-extrabold text-xs rounded-xl shadow-sm transition flex items-center justify-center space-x-1.5 flex-shrink-0"
          >
            <span>Upgrade Store Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 1. TOP HEADER & MULTI-PERIOD CONTROLS                         */}
      {/* ------------------------------------------------------------- */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
              <span>{user?.tenantName || 'Store'}</span>
              <span className="text-slate-300 dark:text-slate-700 font-normal">•</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {activeModule === 'FOOTWEAR'
                  ? '👟 Footwear Mart'
                  : activeModule === 'GARMENTS'
                  ? '👕 Garments & Boutique'
                  : activeModule === 'PERFUME'
                  ? '🧪 Perfumery & Attar'
                  : activeModule === 'COSMETICS'
                  ? '💄 Cosmetics & Beauty'
                  : activeModule === 'RESTAURANT_CAFE'
                  ? '🍔 Restaurant & Cafe'
                  : activeModule === 'PHARMACY'
                  ? '💊 Pharmacy & Medical Store'
                  : activeModule === 'WHOLESALE'
                  ? '📦 Wholesale & FMCG Distribution'
                  : '🛒 Supermart & Kiryana'}
              </span>
            </h1>
            {isRefreshing && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400 rounded-full animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-ping" />
                Syncing...
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time industry metrics, counter billing, stock velocity & customer Khata ledger
          </p>
        </div>

        {/* Action Controls & Multi-Period Segmented Control */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsCashDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 rounded-xl text-xs font-bold transition shadow-xs"
            title="Audit Day-End Drawer Cash (Sham ka Hisaab)"
          >
            <Calculator className="w-3.5 h-3.5 text-emerald-600" />
            <span>Cash Drawer (شام کا حساب)</span>
          </button>

          <PeriodSelector
            activePeriod={activePeriod}
            onPeriodChange={handlePeriodChange}
            startDate={customDates.startDate}
            endDate={customDates.endDate}
            isLoading={isRefreshing}
          />

          <button
            type="button"
            onClick={() => navigate('/pos')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black rounded-xl text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Open POS Counter</span>
          </button>
        </div>
      </motion.div>

      {/* ------------------------------------------------------------- */}
      {/* 2. Active Business Model Isolation Banner                     */}
      {/* ------------------------------------------------------------- */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-lg flex-shrink-0">
            {activeModule === 'FOOTWEAR' ? '👟' : activeModule === 'GARMENTS' ? '👕' : activeModule === 'PERFUME' ? '🧴' : activeModule === 'COSMETICS' ? '💄' : activeModule === 'RESTAURANT_CAFE' ? '🍔' : activeModule === 'PHARMACY' ? '💊' : activeModule === 'WHOLESALE' ? '📦' : '🛒'}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Active Business Model:</span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                {activeModule === 'FOOTWEAR'
                  ? 'Footwear & Shoe Mart'
                  : activeModule === 'GARMENTS'
                  ? 'Garments & Apparel Boutique'
                  : activeModule === 'PERFUME'
                  ? 'Perfumery & Fragrance House'
                  : activeModule === 'COSMETICS'
                  ? 'Cosmetics, Skincare & Beauty Mart'
                  : activeModule === 'RESTAURANT_CAFE'
                  ? 'Restaurant, Cafe & Fast Food POS'
                  : activeModule === 'PHARMACY'
                  ? 'Pharmacy, Medical Store & Healthcare POS'
                  : activeModule === 'WHOLESALE'
                  ? 'Wholesale, FMCG & B2B Distribution POS'
                  : 'Super Mart & Kiryana General Store'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Only showing tailored metrics and workflows configured specifically for your retail format.
            </p>
          </div>
        </div>
        <Link
          to="/billing"
          className="text-xs font-bold text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline flex items-center space-x-1 flex-shrink-0"
        >
          <span>Subscription &amp; Plans</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </motion.div>

      {/* ------------------------------------------------------------- */}
      {/* 3. Specialized Business Domain Dashboard (Footwear/Garments)  */}
      {/* ------------------------------------------------------------- */}
      <motion.div variants={itemVariants}>
        {activeModule === 'FOOTWEAR' && (
          <FootwearDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'GARMENTS' && (
          <GarmentsDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'PERFUME' && (
          <PerfumeDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'COSMETICS' && (
          <CosmeticsDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'RESTAURANT_CAFE' && (
          <RestaurantDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'PHARMACY' && (
          <PharmacyDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {activeModule === 'WHOLESALE' && (
          <WholesaleDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
        {(!['FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE', 'PHARMACY', 'WHOLESALE'].includes(activeModule)) && (
          <SupermartDashboard
            statsData={statsData}
            onAddProduct={() => {
              navigate('/inventory?action=add');
              setTimeout(() => window.dispatchEvent(new CustomEvent('open-add-product')), 60);
            }}
            onOpenPos={() => navigate('/pos')}
          />
        )}
      </motion.div>

      {/* 1. Synchronized Top Metric Cards (KPIs) */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <KpiCardsSkeleton key="skeleton-kpis" />
        ) : (
          <motion.div
            key={`kpis-${activePeriod}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              {/* 1. Total Sales Revenue */}
              <div className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5">
                <StatCard
                  title={`${periodLabel} Total Sales`}
                  value={formatCurrency(statsData.totalSales ?? cashSales ?? 0)}
                  icon={TrendingUp}
                  color="blue"
                  subtitle={
                    <span
                      className={`inline-flex items-center gap-1 font-bold ${
                        isPositiveGrowth
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-500'
                      }`}
                    >
                      {isPositiveGrowth ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {Math.abs(growth)}% vs prev {activePeriod === 'today' ? 'day' : 'period'}
                      </span>
                    </span>
                  }
                />
              </div>

              {/* 2. Net Take-Home Profit (After Store Expenses) */}
              <div className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5">
                <StatCard
                  title={`${periodLabel} Net Profit`}
                  value={formatCurrency(netProfit)}
                  icon={DollarSign}
                  color="emerald"
                  subtitle={
                    <span className="text-slate-500 font-semibold flex items-center gap-1">
                      <span>Margin:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        {statsData.profitMargin ?? 0}%
                      </span>
                      <span className="text-[10px] text-slate-400">(After Expenses)</span>
                    </span>
                  }
                />
              </div>

              {/* 3. Operating Store Expenses */}
              <div className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5">
                <StatCard
                  title={`${periodLabel} Expenses`}
                  value={formatCurrency(statsData.totalExpenses ?? 0)}
                  icon={Wallet}
                  color="rose"
                  subtitle={
                    <Link
                      to="/expenses"
                      className="text-rose-600 dark:text-rose-400 font-bold hover:underline flex items-center gap-1"
                    >
                      <span>Store Expenses</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  }
                />
              </div>

              {/* 4. Total Orders / Bills & AOV */}
              <div className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5">
                <StatCard
                  title={`${periodLabel} Orders`}
                  value={`${statsData.orderCount ?? 0} Bills`}
                  icon={Receipt}
                  color="indigo"
                  subtitle={
                    <span className="text-slate-500 font-medium">
                      AOV:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {formatCurrency(statsData.averageOrderValue ?? 0)}
                      </strong>
                    </span>
                  }
                />
              </div>

              {/* 5. Khata / Udhar Given in Period */}
              <div className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5">
                <StatCard
                  title={`${periodLabel} Udhar Given`}
                  value={formatCurrency(udharGiven)}
                  icon={BookOpen}
                  color="amber"
                  subtitle={
                    <Link
                      to="/khata"
                      className="text-amber-700 dark:text-amber-400 font-bold hover:underline flex items-center gap-1"
                    >
                      <span>Khata Ledger</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  }
                />
              </div>

              {/* 6. Low Stock Warning KPI Card */}
              <div
                onClick={scrollToLowStock}
                className="transform transition duration-300 hover:scale-[1.02] hover:-translate-y-0.5 cursor-pointer"
                title="Click to view and restock critical inventory items"
              >
                <StatCard
                  title="Low Stock Alert"
                  value={
                    <span className="flex items-center gap-2">
                      <span>
                        {lowStockCount} {lowStockCount === 1 ? 'Item' : 'Items'}
                      </span>
                      {lowStockCount > 0 && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse">
                          Alert
                        </span>
                      )}
                    </span>
                  }
                  icon={AlertTriangle}
                  color={lowStockCount > 0 ? 'rose' : 'brand'}
                  subtitle={
                    lowStockCount > 0 ? (
                      <span className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1">
                        <span>Restock Required</span>
                        <ArrowDownRight className="w-3.5 h-3.5 animate-bounce" />
                      </span>
                    ) : (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <span>Stock Healthy</span>
                      </span>
                    )
                  }
                />
              </div>
            </div>

            {/* Cash, Card & Khata Collections Breakdown Bar */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                  {periodLabel} Collections Split:
                </span>

                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="font-medium text-slate-600 dark:text-slate-400">Cash:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {formatCurrency(cashSales)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="font-medium text-slate-600 dark:text-slate-400">Card:</span>
                  <span className="font-extrabold text-slate-900 dark:text-white">
                    {formatCurrency(statsData.cardCollected ?? 0)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-medium text-slate-600 dark:text-slate-400">Khata Udhar:</span>
                  <span className="font-extrabold text-amber-600 dark:text-amber-400">
                    {formatCurrency(udharGiven)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="font-medium text-slate-600 dark:text-slate-400">Total Market Udhar:</span>
                  <span className="font-extrabold text-rose-600 dark:text-rose-400">
                    {formatCurrency(totalReceivable)}
                  </span>
                </div>
              </div>

              {/* Quick POS New Sale Button */}
              <Link
                to="/pos"
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white font-extrabold text-xs rounded-xl shadow-sm transition flex-shrink-0"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New POS Sale</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. 7-Day Sales vs. Net Profit Performance Chart */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <ChartSkeleton key="skeleton-7day" />
        ) : (
          <motion.div
            key="chart-7day"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <SevenDaySalesProfitChart
              data={safeSevenDayTrend}
              isLoading={isLoading}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Main Dynamic Sales & Profit Chart (Reacts strictly to Period) */}
      <AnimatePresence mode="wait">
        {isLoading ? (
          <ChartSkeleton key="skeleton-chart" />
        ) : (
          <motion.div
            key={`chart-${activePeriod}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <HourlySalesVelocityCard
              timeseries={safeTimeseries}
              activePeriod={activePeriod}
              onRefresh={() => fetchDashboardData(activePeriod)}
              isRefreshing={isRefreshing}
              lastSyncedAt={lastSyncedAt}
              stats={statsData}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Low Stock & Critical Inventory Restock Widget */}
      <motion.div variants={itemVariants}>
        <LowStockAlertWidget
          products={safeLowStockProducts}
          businessType={activeModule}
          onRestockSuccess={handleRestockSuccess}
          isLoading={isLoading}
        />
      </motion.div>

      {/* 3. Lower Section: Detailed Transactions Table (2 Cols) & Top 5 Selling Products (1 Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 4. Transactions / Sales Log Table (2 Cols) */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <TableSkeleton key="skeleton-table" />
            ) : (
              <motion.div
                key={`table-${activePeriod}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-brand-600" />
                      <span>{periodLabel} Sales Transactions</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {safeRecentOrders.length}
                      </span>
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Real-time counter sales completed within this active period
                    </p>
                  </div>

                  {/* 1-Click CSV Export for active period */}
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      disabled={safeRecentOrders.length === 0}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 disabled:opacity-50"
                      title="Export this view to CSV"
                    >
                      <Download className="w-3.5 h-3.5 text-brand-600" />
                      <span>Export CSV</span>
                    </button>

                    <Link
                      to="/orders"
                      className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 font-bold text-xs rounded-xl transition flex items-center space-x-1"
                    >
                      <span>All Orders</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold rounded-l-lg">Order #</th>
                        <th className="py-2.5 px-3 font-semibold">Customer</th>
                        <th className="py-2.5 px-3 font-semibold">Method</th>
                        <th className="py-2.5 px-3 font-semibold">Items</th>
                        <th className="py-2.5 px-3 font-semibold">Time</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Profit</th>
                        <th className="py-2.5 px-3 font-semibold text-right rounded-r-lg">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {safeRecentOrders.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="py-8 text-center text-slate-400">
                            No sales recorded for {periodLabel.toLowerCase()} yet.
                          </td>
                        </tr>
                      ) : (
                        safeRecentOrders.slice(0, 10).map((order) => {
                          const pm = (order.paymentMethod || 'CASH').toUpperCase();
                          return (
                            <tr
                              key={order._id}
                              className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                            >
                              <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                                {order.orderNumber}
                              </td>
                              <td className="py-3 px-3 text-slate-600 dark:text-slate-400 truncate max-w-[130px]">
                                {order.customerName || order.customer?.name || 'Walk-in'}
                              </td>
                              <td className="py-3 px-3">
                                <span
                                  className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                                    pm === 'KHATA'
                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                      : pm === 'CARD'
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                      : pm === 'SPLIT'
                                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300'
                                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                  }`}
                                >
                                  {pm}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-slate-500 text-[11px]">
                                {order.itemsCount || (order.items || []).length || 1}
                              </td>
                              <td className="py-3 px-3 text-slate-400 text-[11px] whitespace-nowrap">
                                {new Date(order.createdAt).toLocaleTimeString('en-PK', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </td>
                              <td className="py-3 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">
                                +{formatCurrency(order.netProfit || 0)}
                              </td>
                              <td className="py-3 px-3 text-right font-black text-slate-900 dark:text-white">
                                {formatCurrency(order.grandTotal || order.total || 0)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. Top-Selling Products Widget (Reacts strictly to Period) */}
        <div>
          <AnimatePresence mode="wait">
            {isLoading ? (
              <TopProductsSkeleton key="skeleton-top-products" />
            ) : (
              <motion.div
                key={`products-${activePeriod}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>{periodLabel} Best Sellers</span>
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      Top performers ranked for this time window
                    </p>
                  </div>
                  <Link
                    to="/products"
                    className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Catalog
                  </Link>
                </div>

                <div className="space-y-3">
                  {safeTopSellingProducts.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No products sold during {periodLabel.toLowerCase()} yet.
                    </div>
                  ) : (
                    safeTopSellingProducts.map((p, idx) => (
                      <div
                        key={p._id || p.productId || idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <div className="flex items-center space-x-3 truncate">
                          {/* Product thumbnail */}
                          <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-700 flex-shrink-0">
                            <img
                              src={getSafeImageUrl(p.image, p.category, p.title)}
                              alt={p.title}
                              className="w-full h-full object-cover"
                              onError={(e) => handleImageError(e, p.category, p.title)}
                            />
                            <span className="absolute bottom-0 right-0 px-1 text-[8px] font-black bg-slate-900/80 text-white rounded-tl">
                              #{idx + 1}
                            </span>
                          </div>

                          <div className="truncate">
                            <div className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">
                              {p.title}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {p.category || 'Retail'} • {p.sku}
                            </div>
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0 ml-2">
                          <div className="font-black text-xs text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(p.totalRevenue || 0)}
                          </div>
                          <div className="text-[10px] text-slate-500 font-bold">
                            {p.unitsSold || p.totalUnitsSold || 0} sold
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Cash Drawer Audit Modal */}
      <CashDrawerModal
        isOpen={isCashDrawerOpen}
        onClose={() => setIsCashDrawerOpen(false)}
      />
    </motion.div>
  );
};

export default DashboardPage;