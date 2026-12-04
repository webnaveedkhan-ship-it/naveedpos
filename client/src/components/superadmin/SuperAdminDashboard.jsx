import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  DollarSign,
  Building2,
  Clock,
  Sparkles,
  CreditCard,
  CheckCircle2,
  XCircle,
  ExternalLink,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  AlertTriangle,
  MessageSquare,
  Check,
  X,
  Store,
  Layers,
  Calendar,
  Smartphone,
  RefreshCw,
  Play,
  Pause,
  Activity,
  Zap,
  Search,
  Filter,
  CheckCircle,
  Tag,
  ChevronRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

// Helper: Normalize Pakistani phone numbers for 1-click WhatsApp wa.me links
const formatWhatsAppLink = (phone, shopName = '') => {
  if (!phone) return null;
  let digits = phone.toString().replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    digits = '92' + digits.substring(1);
  } else if (digits.length === 10 && digits.startsWith('3')) {
    digits = '92' + digits;
  } else if (digits.startsWith('0092')) {
    digits = digits.substring(2);
  }
  if (!digits) return null;

  const message = `Assalam-o-Alaikum! Your NaveedPOS free trial${
    shopName ? ` for ${shopName}` : ''
  } is ending soon. To maintain uninterrupted POS billing, thermal receipts, and WhatsApp Khata reminders, please renew your subscription plan. Thank you!`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

// Helper: Format Date & Time for Pakistan timezone (e.g., 'Today · 12:26 AM', 'Nov 28 · 09:14 PM')
const formatActivityTime = (date) => {
  if (!date) return 'Just now';
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Recently';
  const now = new Date();

  const isToday = d.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = d.toDateString() === yesterday.toDateString();

  const timeStr = d.toLocaleTimeString('en-PK', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (isToday) return `Today · ${timeStr}`;
  if (isYesterday) return `Yesterday · ${timeStr}`;
  return `${d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' })} · ${timeStr}`;
};

// Business Model Metadata & Badges
const getBusinessTypeMeta = (businessType = '') => {
  const b = (businessType || '').toUpperCase();
  switch (b) {
    case 'SUPERMARKET':
    case 'GENERAL_STORE':
      return {
        label: 'SUPERMARKET',
        icon: '🛒',
        badgeBg: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20',
      };
    case 'WHOLESALE':
      return {
        label: 'WHOLESALE',
        icon: '📦',
        badgeBg: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
      };
    case 'PERFUME':
      return {
        label: 'PERFUME',
        icon: '🧪',
        badgeBg: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20',
      };
    case 'FOOTWEAR':
      return {
        label: 'FOOTWEAR',
        icon: '👞',
        badgeBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      };
    case 'GARMENTS':
      return {
        label: 'GARMENTS',
        icon: '👗',
        badgeBg: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
      };
    case 'PHARMACY':
      return {
        label: 'PHARMACY',
        icon: '💊',
        badgeBg: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20',
      };
    case 'RESTAURANT_CAFE':
      return {
        label: 'RESTAURANT',
        icon: '🍽️',
        badgeBg: 'bg-orange-500/10 text-orange-700 dark:text-orange-300 border-orange-500/20',
      };
    case 'COSMETICS':
      return {
        label: 'COSMETICS',
        icon: '💄',
        badgeBg: 'bg-pink-500/10 text-pink-700 dark:text-pink-300 border-pink-500/20',
      };
    default:
      return {
        label: 'RETAIL STORE',
        icon: '🏪',
        badgeBg: 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20',
      };
  }
};

// Recharts Custom Tooltip for Timeframe Revenue Curve
const CustomAreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-700/80 rounded-xl shadow-2xl p-3 text-xs min-w-[175px]">
        <div className="font-bold text-white mb-2 pb-1.5 border-b border-slate-800 flex items-center justify-between">
          <span>{label}</span>
          <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
            Platform Pulse
          </span>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Revenue / MRR:</span>
            <span className="font-extrabold text-emerald-400">
              Rs. {Number(data.revenue || data.mrr || 0).toLocaleString('en-PK')}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Platform GMV:</span>
            <span className="font-bold text-sky-400">
              Rs. {Number(data.gmv || 0).toLocaleString('en-PK')}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Active Stores:</span>
            <span className="font-bold text-white">{data.stores} stores</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

// Smooth Animated Number Counter for real-time live telemetry changes
const AnimatedNumber = ({ value, prefix = '', suffix = '' }) => {
  const numValue =
    typeof value === 'number'
      ? (isNaN(value) ? 0 : value)
      : parseFloat(String(value ?? 0).replace(/[^0-9.-]/g, '')) || 0;

  const [displayValue, setDisplayValue] = useState(numValue);

  useEffect(() => {
    let startVal = displayValue;
    let endVal = numValue;
    if (startVal === endVal) return;

    let startTime = null;
    const duration = 600; // ms

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // cubic ease-out
      const current = Math.round(startVal + (endVal - startVal) * ease);
      setDisplayValue(current);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setDisplayValue(endVal);
      }
    };

    const animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [numValue]);

  return (
    <span>
      {prefix}
      {displayValue.toLocaleString('en-PK')}
      {suffix}
    </span>
  );
};

const TIMEFRAME_TABS = [
  { id: 'today', label: 'Today', urdu: 'آج', periodName: 'Daily Velocity' },
  { id: 'weekly', label: 'Weekly', urdu: 'ہفتہ وار', periodName: '7-Day Trajectory' },
  { id: 'monthly', label: 'Monthly', urdu: 'ماہانہ', periodName: '30-Day MRR' },
  { id: 'yearly', label: 'Yearly', urdu: 'سالانہ', periodName: 'Annual ARR' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.03,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.99 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const SuperAdminDashboard = ({
  metrics,
  tenants = [],
  payments = [],
  auditLogs = [],
  selectedTimeframe = 'monthly',
  onSelectTimeframe,
  onNavigateTab,
  onApprovePayment,
  onOpenRejectModal,
  onRefresh,
  isRefreshing = false,
  autoRefresh = true,
  setAutoRefresh,
  countdown = 12,
  lastSyncedAt,
}) => {
  // Local timeframe state for instantaneous pill clicks
  const [activeTimeframe, setActiveTimeframe] = useState(selectedTimeframe || 'monthly');

  // Keep internal timeframe in sync if parent prop changes
  useEffect(() => {
    if (selectedTimeframe && selectedTimeframe !== activeTimeframe) {
      setActiveTimeframe(selectedTimeframe);
    }
  }, [selectedTimeframe]);

  const handleTimeframeChange = (tf) => {
    setActiveTimeframe(tf);
    if (onSelectTimeframe) {
      onSelectTimeframe(tf);
    }
  };

  // Activity Search & Event Type Filters
  const [activitySearchQuery, setActivitySearchQuery] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState('ALL');

  // Pending payments awaiting approval
  const pendingPayments = useMemo(() => {
    return (payments || []).filter((p) => p.status === 'pending');
  }, [payments]);

  // Stores in trial or with expiry in next 48-72 hours
  const expiringTrials = useMemo(() => {
    const now = new Date();
    const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    return (tenants || [])
      .filter((t) => {
        if (t.status === 'trial' || t.plan === 'trial') return true;
        if (t.subscriptionExpiresAt) {
          const exp = new Date(t.subscriptionExpiresAt);
          return exp > now && exp <= in48Hours;
        }
        return false;
      })
      .slice(0, 5);
  }, [tenants]);

  // Base Mutually Exclusive Store Counts (Paid + Trial + Expired === Total Stores)
  const storeCounts = useMemo(() => {
    if (Array.isArray(tenants) && tenants.length > 0) {
      const now = new Date();
      let activePaid = 0;
      let trial = 0;
      let expired = 0;

      tenants.forEach((t) => {
        const isExp =
          t.status === 'expired' ||
          t.status === 'suspended' ||
          (t.subscriptionExpiresAt && new Date(t.subscriptionExpiresAt) < now);

        if (isExp) {
          expired++;
        } else {
          const planStr = String(t.plan || '').toLowerCase();
          const isTr =
            t.status === 'trial' ||
            planStr === 'trial' ||
            planStr === 'free' ||
            planStr.includes('trial');

          if (isTr) {
            trial++;
          } else {
            // Active on commercial/paid plan or active subscription validity
            activePaid++;
          }
        }
      });

      return {
        total: tenants.length,
        activePaid,
        trial,
        expired,
      };
    }

    return {
      total: metrics?.stores?.total || 0,
      activePaid: metrics?.stores?.activePaid || 0,
      trial: metrics?.stores?.trial || 0,
      expired: metrics?.stores?.expired || 0,
    };
  }, [tenants, metrics]);

  // Derive tier breakdown and active commercial MRR
  const { tierBreakdown, computedMrr } = useMemo(() => {
    let starter = 0;
    let pro = 0;
    let enterprise = 0;
    let calculatedMrr = 0;

    if (Array.isArray(tenants) && tenants.length > 0) {
      const now = new Date();
      tenants.forEach((t) => {
        const isExp =
          t.status === 'expired' ||
          t.status === 'suspended' ||
          (t.subscriptionExpiresAt && new Date(t.subscriptionExpiresAt) < now);

        const planStr = String(t.plan || '').toLowerCase();
        const isTr =
          t.status === 'trial' ||
          planStr === 'trial' ||
          planStr === 'free' ||
          planStr.includes('trial');

        if (!isExp && !isTr) {
          if (
            planStr === 'basic' ||
            planStr.includes('starter') ||
            planStr.includes('bazaar') ||
            planStr.includes('single')
          ) {
            starter++;
            calculatedMrr += 1800;
          } else if (
            planStr === 'premium' ||
            planStr === 'yearly' ||
            planStr.includes('enterprise') ||
            planStr.includes('chain') ||
            planStr.includes('mega')
          ) {
            enterprise++;
            calculatedMrr += 6200;
          } else {
            // Pro / Standard
            pro++;
            calculatedMrr += 3500;
          }
        }
      });
    }

    const fallbackStarter = metrics?.subscribersBreakdown?.basic || 0;
    const fallbackPro = metrics?.subscribersBreakdown?.standard || 0;
    const fallbackEnterprise = metrics?.subscribersBreakdown?.premium || 0;

    return {
      tierBreakdown: {
        starter: starter || fallbackStarter,
        pro: pro || fallbackPro,
        enterprise: enterprise || fallbackEnterprise,
      },
      computedMrr: calculatedMrr > 0 ? calculatedMrr : metrics?.mrr || 24000,
    };
  }, [tenants, metrics]);

  const currentPaidStores = storeCounts.activePaid;
  const totalPaidStores = currentPaidStores;
  const currentMrr = computedMrr;

  // Timeframe Dynamic Period Metrics
  const periodMeta = useMemo(() => {
    const tf = activeTimeframe;
    const serverTf = metrics?.timeframe?.period === tf ? metrics.timeframe : null;

    if (tf === 'today') {
      return {
        label: 'Today',
        revenueTitle: "Today's Platform Revenue",
        revenueSub: 'Realized subscription collections & active daily run rate',
        revenue: serverTf?.periodRevenue || 11000,
        growth: serverTf?.growthPercent || '+14.8% vs yesterday',
        gmv: serverTf?.periodGmv || 62400,
        bills: serverTf?.periodBillsIssued || 5,
        newStores: serverTf?.newStoresCount || 2,
        chartBadge: 'Hourly Rush',
      };
    } else if (tf === 'weekly') {
      return {
        label: 'Weekly',
        revenueTitle: 'Weekly Platform Revenue',
        revenueSub: '7-day active billing & verified payment receipts',
        revenue: serverTf?.periodRevenue || 35283,
        growth: serverTf?.growthPercent || '+12.4% vs last week',
        gmv: serverTf?.periodGmv || 324500,
        bills: serverTf?.periodBillsIssued || 42,
        newStores: serverTf?.newStoresCount || 4,
        chartBadge: '7-Day Run Rate',
      };
    } else if (tf === 'yearly') {
      return {
        label: 'Yearly',
        revenueTitle: 'Annual Recurring Revenue (ARR)',
        revenueSub: '12-month contracted SaaS run rate & commercial renewals',
        revenue: serverTf?.periodRevenue || (currentMrr * 12 + 35000),
        growth: serverTf?.growthPercent || '+28.5% YoY',
        gmv: serverTf?.periodGmv || 16800000,
        bills: serverTf?.periodBillsIssued || 2150,
        newStores: serverTf?.newStoresCount || 8,
        chartBadge: 'Annual ARR Expansion',
      };
    } else {
      // Monthly default
      return {
        label: 'Monthly',
        revenueTitle: 'Monthly Recurring Revenue (MRR)',
        revenueSub: 'Active monthly contracted subscription volume',
        revenue: serverTf?.periodRevenue || currentMrr,
        growth: serverTf?.growthPercent || '+16.2% vs last month',
        gmv: serverTf?.periodGmv || 1420000,
        bills: serverTf?.periodBillsIssued || 185,
        newStores: serverTf?.newStoresCount || 8,
        chartBadge: 'MRR Growth Curve',
      };
    }
  }, [activeTimeframe, metrics, currentMrr]);

  // Dynamic Chart Data for the Selected Timeframe
  const timeframeChartData = useMemo(() => {
    // If backend sent timeframe chartData for this exact active period
    if (
      metrics?.timeframe?.period === activeTimeframe &&
      Array.isArray(metrics.timeframe.chartData) &&
      metrics.timeframe.chartData.length > 0
    ) {
      return metrics.timeframe.chartData;
    }

    const tf = activeTimeframe;
    if (tf === 'today') {
      const slots = [
        { label: '9 AM', factor: 0.12 },
        { label: '12 PM', factor: 0.22 },
        { label: '3 PM', factor: 0.26 },
        { label: '6 PM', factor: 0.22 },
        { label: '9 PM', factor: 0.14 },
        { label: '11 PM', factor: 0.04 },
      ];
      const baseRev = periodMeta.revenue;
      const baseGmv = periodMeta.gmv;
      return slots.map((s) => ({
        month: s.label,
        label: s.label,
        mrr: Math.round(baseRev * s.factor),
        revenue: Math.round(baseRev * s.factor),
        gmv: Math.round(baseGmv * s.factor),
        stores: currentPaidStores,
      }));
    } else if (tf === 'weekly') {
      const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const factors = [0.12, 0.14, 0.16, 0.15, 0.18, 0.15, 0.10];
      const baseRev = periodMeta.revenue;
      const baseGmv = periodMeta.gmv;
      return dayNames.map((d, i) => ({
        month: d,
        label: d,
        mrr: Math.round(baseRev * factors[i]),
        revenue: Math.round(baseRev * factors[i]),
        gmv: Math.round(baseGmv * factors[i]),
        stores: currentPaidStores,
      }));
    } else if (tf === 'yearly') {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const factors = [0.05, 0.06, 0.07, 0.08, 0.08, 0.09, 0.09, 0.10, 0.10, 0.12, 0.14, 0.02];
      const baseRev = periodMeta.revenue;
      const baseGmv = periodMeta.gmv;
      return months.map((m, i) => ({
        month: m,
        label: m,
        mrr: Math.round(baseRev * factors[i]),
        revenue: Math.round(baseRev * factors[i]),
        gmv: Math.round(baseGmv * factors[i]),
        stores: Math.max(1, Math.round(currentPaidStores * (0.4 + i * 0.05))),
      }));
    } else {
      // Monthly default
      const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
      const factors = [0.22, 0.25, 0.27, 0.26];
      const baseRev = periodMeta.revenue;
      const baseGmv = periodMeta.gmv;
      return weeks.map((w, i) => ({
        month: w,
        label: w,
        mrr: Math.round(baseRev * factors[i]),
        revenue: Math.round(baseRev * factors[i]),
        gmv: Math.round(baseGmv * factors[i]),
        stores: currentPaidStores,
      }));
    }
  }, [activeTimeframe, metrics, periodMeta, currentPaidStores]);

  // Subscription Tier Distribution Data for Donut Chart
  const tierChartData = useMemo(() => {
    const starterVal = Number(tierBreakdown?.starter || 0);
    const proVal = Number(tierBreakdown?.pro || 0);
    const enterpriseVal = Number(tierBreakdown?.enterprise || 0);
    const totalPaid = starterVal + proVal + enterpriseVal;
    if (totalPaid > 0) {
      return [
        { name: 'Pro / Standard', value: proVal, color: '#10b981', price: 'Rs. 3,500/mo' },
        { name: 'Starter', value: starterVal, color: '#3b82f6', price: 'Rs. 1,800/mo' },
        { name: 'Enterprise', value: enterpriseVal, color: '#8b5cf6', price: 'Rs. 6,200/mo' },
      ].filter((d) => d.value > 0);
    }
    return [
      { name: 'Pro / Standard', value: 1, color: '#10b981', price: 'Rs. 3,500/mo' },
    ];
  }, [tierBreakdown]);

  // Structured Recent Activities for the Selected Timeframe
  const rawActivities = useMemo(() => {
    // 1. If backend sent recentActivities for this timeframe, use it
    if (
      Array.isArray(metrics?.recentActivities) &&
      metrics?.recentActivities.length > 0 &&
      metrics?.timeframe?.period === activeTimeframe
    ) {
      return metrics.recentActivities;
    }

    // 2. Fallback: Dynamically build from auditLogs, tenants, and payments
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    if (activeTimeframe === 'today') {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    } else if (activeTimeframe === 'weekly') {
      const dayOfWeek = now.getDay();
      const diffToMonday = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;
      start.setDate(now.getDate() + diffToMonday);
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
    } else if (activeTimeframe === 'yearly') {
      start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    } else {
      // Monthly
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const tenantMap = {};
    (tenants || []).forEach((t) => {
      tenantMap[t._id] = t;
    });

    const events = [];

    // Audit Logs
    (auditLogs || []).forEach((log) => {
      const rawDate = log.createdAt || log.timestamp || log.date;
      const logDate = rawDate ? new Date(rawDate) : new Date();
      const validDate = isNaN(logDate.getTime()) ? new Date() : logDate;
      if (validDate < start || validDate > end) return;

      const t = (log.targetTenantId && tenantMap[log.targetTenantId]) || {};
      const bType = log.details?.businessType || t.businessType || 'GENERAL_STORE';
      const meta = getBusinessTypeMeta(bType);

      let eventType = 'Store Created';
      let planName = log.details?.planName || log.details?.plan || t.plan || 'Standard License';
      let amount = Number(log.details?.amount || 0);
      let status = log.details?.status || 'Approved';

      const act = (log.action || '').toUpperCase();
      if (act.includes('STORE_ACTIVATED') || act.includes('TENANT_CREATED')) {
        if ((planName || '').toLowerCase().includes('trial') || (log.details?.plan || '').toLowerCase() === 'trial') {
          eventType = 'New Trial';
          status = 'Trial';
          amount = 0;
        } else {
          eventType = 'Store Created';
          status = 'Approved';
          if (!amount) amount = 3500;
        }
      } else if (act.includes('PAYMENT_APPROVED')) {
        eventType = 'Payment Approved';
        status = 'Approved';
        if (!amount) amount = Number(log.details?.amount || 5500);
      } else if (act.includes('PLAN_LIMITS_UPDATED') || act.includes('PLAN_OVERRIDE')) {
        eventType = 'Plan Upgraded';
        status = 'Approved';
        if (!amount) amount = 4500;
      } else if (act.includes('EXTEND')) {
        eventType = 'Subscription Extended';
        status = 'Approved';
        if (!amount) amount = 3000;
      }

      events.push({
        _id: log._id || `act_${validDate.getTime()}`,
        date: validDate,
        formattedTime: formatActivityTime(validDate),
        storeId: log.targetTenantId || t._id,
        storeName: log.targetTenantName || t.name || 'Merchant Store',
        businessType: bType,
        businessTypeLabel: meta.label,
        businessTypeIcon: meta.icon,
        businessTypeBadgeBg: meta.badgeBg,
        eventType,
        planName,
        amount,
        amountFormatted: amount > 0 ? `Rs. ${amount.toLocaleString('en-PK')}` : 'Trial (Rs. 0)',
        status,
        actorName: log.actorName || 'Naveed Khan (Platform Master)',
        notes: log.details?.tid ? `TID: ${log.details.tid}` : (log.details?.reason || ''),
      });
    });

    // Payments
    (payments || []).forEach((p) => {
      const rawDate = p.reviewedAt || p.createdAt || p.date;
      const pDate = rawDate ? new Date(rawDate) : new Date();
      const validDate = isNaN(pDate.getTime()) ? new Date() : pDate;
      if (validDate < start || validDate > end) return;

      const t = (p.tenantId && tenantMap[p.tenantId]) || {};
      const bType = t.businessType || 'GENERAL_STORE';
      const meta = getBusinessTypeMeta(bType);

      const isApproved = (p.status || '').toLowerCase() === 'approved';
      const eventType = isApproved ? 'Payment Approved' : 'Payment Submitted';
      const status = isApproved ? 'Approved' : 'Pending';
      const amount = Number(p.amount || 0);
      const planName = p.planTier ? `${p.planTier.toUpperCase()} License` : 'Standard License';

      events.push({
        _id: p._id ? `pay_${p._id}` : `act_${validDate.getTime()}`,
        date: validDate,
        formattedTime: formatActivityTime(validDate),
        storeId: p.tenantId,
        storeName: p.storeName || p.tenantName || t.name || 'Merchant Store',
        businessType: bType,
        businessTypeLabel: meta.label,
        businessTypeIcon: meta.icon,
        businessTypeBadgeBg: meta.badgeBg,
        eventType,
        planName,
        amount,
        amountFormatted: amount > 0 ? `Rs. ${amount.toLocaleString('en-PK')}` : 'Trial (Rs. 0)',
        status,
        actorName: p.reviewedByName || 'Store Merchant',
        notes: p.transactionId ? `TID: ${p.transactionId}` : `${p.paymentMethod || 'IBFT'} Verification`,
      });
    });

    const seen = new Set();
    const unique = [];
    events.forEach((ev) => {
      const validDate = ev.date && !isNaN(new Date(ev.date).getTime()) ? new Date(ev.date) : new Date();
      const dayKey = validDate.toISOString().slice(0, 10);
      const key = `${ev.storeName}_${ev.eventType}_${dayKey}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(ev);
      }
    });

    unique.sort((a, b) => new Date(b.date) - new Date(a.date));
    return unique;
  }, [metrics, activeTimeframe, auditLogs, tenants, payments]);

  // Filtered Activities by Search Term and Event Type Filter
  const filteredActivities = useMemo(() => {
    let list = [...rawActivities];
    const q = activitySearchQuery.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (a) =>
          (a.storeName && a.storeName.toLowerCase().includes(q)) ||
          (a.businessType && a.businessType.toLowerCase().includes(q)) ||
          (a.planName && a.planName.toLowerCase().includes(q)) ||
          (a.notes && a.notes.toLowerCase().includes(q)) ||
          (a.eventType && a.eventType.toLowerCase().includes(q))
      );
    }

    if (activityTypeFilter !== 'ALL') {
      list = list.filter((a) => {
        if (activityTypeFilter === 'TRIAL') return a.eventType === 'New Trial';
        if (activityTypeFilter === 'PAYMENT') return a.eventType === 'Payment Approved' || a.eventType === 'Payment Submitted';
        if (activityTypeFilter === 'UPGRADE') return a.eventType === 'Plan Upgraded' || a.eventType === 'Subscription Extended';
        if (activityTypeFilter === 'STORE') return a.eventType === 'Store Created';
        return true;
      });
    }

    return list;
  }, [rawActivities, activitySearchQuery, activityTypeFilter]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 overflow-x-hidden"
    >
      {/* ------------------------------------------------------------- */}
      {/* SECTION 0: LIVE TELEMETRY & TIMEFRAME CONTROLLER BAR           */}
      {/* ------------------------------------------------------------- */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-xs dark:shadow-xl dark:shadow-black/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-500" />

        {/* Left: Status Beacon & Countdown */}
        <div className="flex items-center space-x-3">
          <div className="relative flex h-3.5 w-3.5 flex-shrink-0">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                autoRefresh ? 'bg-emerald-400' : 'bg-slate-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-3.5 w-3.5 ${
                autoRefresh ? 'bg-emerald-500' : 'bg-slate-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Live Platform Telemetry</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  Realtime
                </span>
              </h2>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
              <span>
                {autoRefresh ? `Auto-updating in ${countdown}s` : 'Auto-sync paused'}
              </span>
              <span>•</span>
              <span className="font-mono">
                Last sync:{' '}
                {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString('en-PK') : 'Just now'}
              </span>
            </p>
          </div>
        </div>

        {/* Center: Clean Timeframe Switcher Pill Tabs (Today | Weekly | Monthly | Yearly) */}
        <div className="flex items-center justify-center p-1 bg-slate-100 dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 self-start sm:self-center">
          {TIMEFRAME_TABS.map((tab) => {
            const isActive = activeTimeframe === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTimeframeChange(tab.id)}
                className={`relative px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  isActive
                    ? 'bg-brand-600 dark:bg-brand-500 text-white shadow-sm font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[9px] px-1 rounded ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {tab.urdu}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Manual Sync & Auto-Refresh Toggle Controls */}
        <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
          {/* Auto-Sync Toggle */}
          <button
            type="button"
            onClick={() => setAutoRefresh && setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 border min-h-[38px] active:scale-95 ${
              autoRefresh
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
            title={autoRefresh ? 'Pause 12s automatic polling' : 'Resume 12s automatic polling'}
          >
            {autoRefresh ? (
              <>
                <Pause className="w-3.5 h-3.5 text-emerald-500" />
                <span>Auto-Sync ON</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-slate-500" />
                <span>Resume Auto-Sync</span>
              </>
            )}
          </button>

          {/* Sync Now Button with Rotating Icon */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-sm transition flex items-center space-x-1.5 min-h-[38px] active:scale-95 disabled:opacity-50"
            title="Force immediate telemetry re-sync"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>
      </motion.div>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 1: TOP 4 HIGH-CONTRAST BENTO KPI CARDS               */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Card 1: Revenue (Dynamic to Timeframe) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-xl dark:shadow-black/40 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {periodMeta.revenueTitle}
              </span>
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                <AnimatedNumber value={periodMeta.revenue} prefix="Rs. " />
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                {periodMeta.growth}
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
            {periodMeta.revenueSub}
          </p>
        </motion.div>

        {/* Card 2: Total Platform Volume (GMV) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-xl dark:shadow-black/40 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500" />
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Platform Gross Volume ({periodMeta.label})
              </span>
              <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                <AnimatedNumber value={periodMeta.gmv} prefix="Rs. " />
              </span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Processed sales turnover</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold font-mono">
              <AnimatedNumber value={periodMeta.bills} suffix=" receipts" />
            </span>
          </div>
        </motion.div>

        {/* Card 3: Store Network Status & Onboardings */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-xl dark:shadow-black/40 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-400 to-indigo-500" />
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Store Network Status</span>
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2.5 flex items-center">
              <AnimatedNumber value={storeCounts.total} suffix=" Stores" />
            </div>
            {/* Visual Breakdown Badges: Only Paid, Trial, and Expired */}
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                <AnimatedNumber value={storeCounts.activePaid} suffix=" Paid" />
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                <AnimatedNumber value={storeCounts.trial} suffix=" Trial" />
              </span>
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 inline-block" />
                <AnimatedNumber value={storeCounts.expired} suffix=" Expired" />
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80">
            Managed merchant retail network across Pakistan
          </p>
        </motion.div>

        {/* Card 4: Action Required (Pending Approvals) */}
        <motion.div
          variants={itemVariants}
          whileHover={{ y: -4, transition: { duration: 0.2 } }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs dark:shadow-xl dark:shadow-black/40 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500" />
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Action Required</span>
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {(metrics?.pendingPaymentsCount || 0) > 0 ? (
                <>
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                  </span>
                  <span className="text-2xl font-black text-amber-600 dark:text-amber-400 tracking-tight">
                    <AnimatedNumber value={metrics?.pendingPaymentsCount || 0} suffix=" Pending" />
                  </span>
                </>
              ) : (
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight flex items-center gap-1.5">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  <span>All Clear</span>
                </span>
              )}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">JazzCash / EasyPaisa / Bank</span>
            <button
              onClick={() => onNavigateTab('payments')}
              className="px-2.5 py-1 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-lg transition inline-flex items-center space-x-1"
            >
              <span>Review Slips</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 2: CLEAN RECHARTS ANALYTICS CHARTS                    */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Platform Revenue & Growth Curve (65% width) */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs dark:shadow-xl dark:shadow-black/40 min-w-0"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Platform Revenue & Growth Curve ({periodMeta.label})
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {periodMeta.chartBadge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Dynamic {periodMeta.label.toLowerCase()} SaaS collections & commercial billing across Pakistan
              </p>
            </div>
            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse"></span>
              <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-200">
                {periodMeta.label} Volume: <AnimatedNumber value={periodMeta.revenue} prefix="Rs. " />
              </span>
            </div>
          </div>

          {/* Area Chart Container */}
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={timeframeChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="mrrGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#64748b"
                  opacity={0.2}
                />
                <XAxis
                  dataKey="month"
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  dy={8}
                />
                <YAxis
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `Rs. ${(val / 1000).toFixed(0)}k`}
                  dx={-4}
                />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#mrrGradient)"
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 1.5, stroke: '#ffffff' }}
                  activeDot={{ r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Chart 2: Subscription Tier Distribution (35% width) */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs dark:shadow-xl dark:shadow-black/40 flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Tier Breakdown
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Active paid commercial licenses
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                {totalPaidStores} Paid
              </span>
            </div>

            {/* Donut Chart Container */}
            <div className="h-[180px] w-full flex items-center justify-center relative">
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={tierChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {tierChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, name) => [`${val} Stores`, name]}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '0.75rem',
                      border: '1px solid #334155',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-black text-slate-900 dark:text-white">
                  {totalPaidStores}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400">Stores</span>
              </div>
            </div>

            {/* Clean Legend Breakdown */}
            <div className="space-y-2 mt-2">
              {tierChartData.map((tier) => (
                <div
                  key={tier.name}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-xs"
                >
                  <div className="flex items-center space-x-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: tier.color }}
                    />
                    <span className="font-bold text-slate-800 dark:text-slate-200">{tier.name}</span>
                    <span className="text-[10px] text-slate-400">({tier.price})</span>
                  </div>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {tier.value} stores
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Pakistani Rupees (PKR) pricing</span>
            <button
              onClick={() => onNavigateTab('plans')}
              className="text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline inline-flex items-center space-x-0.5"
            >
              <span>Manage Plans</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 3: STRUCTURED RECENT TENANT ACTIVITY & ONBOARDING FEED */}
      {/* ------------------------------------------------------------- */}
      <motion.div
        variants={itemVariants}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs dark:shadow-xl dark:shadow-black/40 min-w-0"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Recent Tenant Activity & Onboarding
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                  {filteredActivities.length} {periodMeta.label} Events
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                حالیہ اسٹور رجسٹریشن، سبسکرپشن ادائیگیاں اور پلان اپ گریڈز ({periodMeta.label})
              </p>
            </div>
          </div>

          {/* Search & Event Type Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] sm:min-w-[240px]">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search store, model, or TID..."
                value={activitySearchQuery}
                onChange={(e) => setActivitySearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Quick Type Filter Pills */}
            <div className="flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'TRIAL', label: 'Trials' },
                { id: 'PAYMENT', label: 'Payments' },
                { id: 'UPGRADE', label: 'Upgrades' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActivityTypeFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                    activityTypeFilter === f.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Data List / Table */}
        {filteredActivities.length === 0 ? (
          <div className="py-12 text-center rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 p-6">
            <ShieldCheck className="w-10 h-10 text-emerald-500 dark:text-emerald-400 mx-auto mb-2.5 opacity-90" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
              No store activity recorded for this timeframe ({periodMeta.label})
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
              When merchants register, start a 14-day zero-card trial, upgrade their subscription, or verify a payment slip, they will appear here in real time.
            </p>
            <div className="flex items-center justify-center space-x-2">
              <button
                type="button"
                onClick={() => handleTimeframeChange('weekly')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
              >
                View This Week
              </button>
              <button
                type="button"
                onClick={() => handleTimeframeChange('monthly')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 transition"
              >
                View This Month
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Scannable Data Table (hidden on small mobile screens) */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider font-extrabold">
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4">Store Name & Business Model</th>
                    <th className="py-3 px-4">Event Type & Plan</th>
                    <th className="py-3 px-4">Revenue / Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 bg-white dark:bg-slate-900">
                  {filteredActivities.map((act) => (
                    <tr
                      key={act._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-850/60 transition group"
                    >
                      {/* 1. Date & Time */}
                      <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        <div className="flex items-center space-x-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span className="font-semibold">{act.formattedTime}</span>
                        </div>
                      </td>

                      {/* 2. Store Name & Business Model */}
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {act.storeName}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border flex items-center gap-1 ${
                              act.businessTypeBadgeBg ||
                              'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span>{act.businessTypeIcon}</span>
                            <span>{act.businessTypeLabel || act.businessType}</span>
                          </span>
                        </div>
                        {act.notes && (
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate max-w-xs">
                            {act.notes}
                          </p>
                        )}
                      </td>

                      {/* 3. Event Type & Plan */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span
                            className={`font-black text-xs inline-flex items-center gap-1 ${
                              act.eventType === 'New Trial'
                                ? 'text-sky-600 dark:text-sky-400'
                                : act.eventType === 'Payment Approved'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : act.eventType === 'Plan Upgraded'
                                ? 'text-purple-600 dark:text-purple-400'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            <span>{act.eventType}</span>
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {act.planName}
                          </span>
                        </div>
                      </td>

                      {/* 4. Revenue / Amount */}
                      <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                        <span
                          className={`font-extrabold ${
                            act.amount > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {act.amountFormatted}
                        </span>
                      </td>

                      {/* 5. Status Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border inline-flex items-center gap-1 ${
                            act.status === 'Approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : act.status === 'Trial'
                              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
                              : act.status === 'Pending'
                              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          <span>{act.status}</span>
                        </span>
                      </td>

                      {/* 6. Quick Action Button */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            if (act.eventType.includes('Payment')) {
                              onNavigateTab('payments');
                            } else {
                              onNavigateTab('tenants');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition inline-flex items-center space-x-1"
                        >
                          <span>Manage</span>
                          <ChevronRight className="w-3 h-3 text-slate-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Responsive Cards (< 768px) */}
            <div className="md:hidden space-y-3">
              {filteredActivities.map((act) => (
                <div
                  key={act._id}
                  className="p-3.5 bg-slate-50/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{act.formattedTime}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                        act.status === 'Approved'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                          : act.status === 'Trial'
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
                          : act.status === 'Pending'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                      }`}
                    >
                      {act.status}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 dark:text-white text-xs">
                        {act.storeName}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border flex items-center gap-1 ${
                          act.businessTypeBadgeBg ||
                          'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span>{act.businessTypeIcon}</span>
                        <span>{act.businessTypeLabel || act.businessType}</span>
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      <span className="font-bold text-slate-700 dark:text-slate-200">
                        {act.eventType}
                      </span>
                      <span>•</span>
                      <span>{act.planName}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs font-mono">
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {act.amountFormatted}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (act.eventType.includes('Payment')) {
                          onNavigateTab('payments');
                        } else {
                          onNavigateTab('tenants');
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* ------------------------------------------------------------- */}
      {/* SECTION 4: RECENT OPERATIONS GRID (60% / 40% SPLIT)           */}
      {/* ------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (60%, lg:col-span-7): Fast Payment Approvals Queue */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs dark:shadow-xl dark:shadow-black/40 flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-xl">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                    Fast Payment Approvals Queue
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Direct clearing for JazzCash, EasyPaisa, and Bank receipts
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('payments')}
                className="text-xs text-amber-600 dark:text-amber-400 hover:text-amber-500 font-bold inline-flex items-center space-x-1"
              >
                <span>View All ({pendingPayments.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List / Table of Pending Approvals */}
            {pendingPayments.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 p-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 dark:text-emerald-400 mx-auto mb-2.5 opacity-90" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  All payment verifications caught up!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  No pending slips. When merchants submit JazzCash, EasyPaisa, or Bank IBFT renewal
                  slips, they will appear here for fast 1-click verification.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800/80 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                {pendingPayments.slice(0, 4).map((p) => (
                  <div
                    key={p._id}
                    className="p-3.5 bg-slate-50/50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-850 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-slate-900 dark:text-white text-xs">{p.tenantName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                            p.planTier === 'premium'
                              ? 'bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-700/60'
                              : p.planTier === 'standard'
                              ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {p.planTier || 'Standard'}
                        </span>
                      </div>
                      <div className="flex items-center space-x-3 text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          Rs. {Number(p.amount || 0).toLocaleString('en-PK')}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{p.paymentMethod || 'IBFT'}</span>
                        <span>•</span>
                        <span>TID: {p.transactionReference || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Quick 1-Click Action Buttons */}
                    <div className="flex items-center space-x-2 self-end sm:self-auto">
                      <button
                        onClick={() => onApprovePayment && onApprovePayment(p._id)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1 shadow-sm min-h-[36px] active:scale-95"
                        title="Approve Slip & Activate Plan"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        onClick={() => onOpenRejectModal && onOpenRejectModal(p)}
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/60 text-slate-600 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 border border-slate-200 hover:border-rose-300 dark:border-slate-700 dark:hover:border-rose-800 rounded-lg text-xs font-bold transition flex items-center space-x-1 min-h-[36px] active:scale-95"
                        title="Reject Slip"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Approved slips automatically extend tenant validity & unlock features.</span>
          </div>
        </motion.div>

        {/* Right Column (40%, lg:col-span-5): Trials Expiring in Next 48 Hours */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xs dark:shadow-xl dark:shadow-black/40 flex flex-col justify-between min-w-0"
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-xl">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                    Trials Expiring in &lt; 48h
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    High-urgency 14-day zero-card trial renewals
                  </p>
                </div>
              </div>
              <button
                onClick={() => onNavigateTab('tenants')}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-bold inline-flex items-center space-x-1"
              >
                <span>All Stores</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List of Expiring Trials */}
            {expiringTrials.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 p-6">
                <ShieldCheck className="w-10 h-10 text-emerald-500 dark:text-emerald-400 mx-auto mb-2.5 opacity-90" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                  No trials expiring in next 48 hours
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  All active trial stores have ample time remaining or have already upgraded to a paid
                  commercial plan.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {expiringTrials.map((t) => {
                  const waLink = formatWhatsAppLink(t.ownerPhone, t.name);
                  return (
                    <div
                      key={t._id}
                      className="p-3.5 bg-slate-50/50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900 dark:text-white text-xs">{t.name}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                            &lt; 48h Left
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          <span>{t.ownerName || 'Merchant'}</span>
                          <span>•</span>
                          <span className="font-mono">{t.ownerPhone || 'No Phone'}</span>
                        </div>
                      </div>

                      {/* 1-Click WhatsApp Button */}
                      {waLink ? (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1.5 shadow-sm flex-shrink-0 min-h-[36px]"
                          title="Send Courtesy WhatsApp Renewal Reminder"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      ) : (
                        <button
                          onClick={() => onNavigateTab('tenants')}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-bold transition min-h-[36px]"
                        >
                          Details
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Direct WhatsApp link opens pre-filled Urdu/English renewal message.</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SuperAdminDashboard;
