import React from 'react';
import { formatCurrency } from '../../../utils/currency';
import TimeframeAnalyticsDiagram from '../TimeframeAnalyticsDiagram';
import {
  Package,
  Layers,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Barcode,
  ArrowRight,
  PlusCircle,
  Tag,
  CheckCircle2,
  RefreshCw,
  ShoppingBag,
  Banknote,
  BookOpen,
} from 'lucide-react';

const FootwearDashboard = ({ statsData, onAddProduct, onOpenPos }) => {
  const shoeSizes = [
    { size: 'Size 6', count: 14, inStock: true, status: 'Low' },
    { size: 'Size 7', count: 42, inStock: true, status: 'Optimal' },
    { size: 'Size 8', count: 68, inStock: true, status: 'Best Seller' },
    { size: 'Size 9', count: 54, inStock: true, status: 'Fast Moving' },
    { size: 'Size 10', count: 31, inStock: true, status: 'Optimal' },
    { size: 'Size 11', count: 9, inStock: true, status: 'Critical Low' },
  ];

  const brandBreakdown = [
    { brand: 'Handmade Peshawari Chappal (Kheri)', pairs: 48, revenue: 144000, share: 38 },
    { brand: 'Bata / Power Shoes', pairs: 36, revenue: 118800, share: 28 },
    { brand: 'Service / Cheetah Casuals', pairs: 27, revenue: 86400, share: 20 },
    { brand: 'Formal Leather Loafers (Local Artisan)', pairs: 18, revenue: 63000, share: 14 },
  ];

  const brokenSizeRuns = [
    {
      title: 'Italian Patent Leather Oxford (Black)',
      remaining: 'Only Size 6 left (1 pair)',
      recommendation: 'Markdown 20% or restock sizes 7-10',
      action: 'Restock Run',
    },
    {
      title: 'Noroz Pure Leather Peshawari Chappal (Mustard)',
      remaining: 'Only Size 11 left (2 pairs)',
      recommendation: 'Core sizes 8 & 9 sold out today',
      action: 'Urgent Order',
    },
    {
      title: 'Air Cushion Lightweight Sneaker (White)',
      remaining: 'Sizes 6 & 11 left',
      recommendation: 'Core run depleted over weekend',
      action: 'Restock Run',
    },
  ];

  const todaySales = statsData?.todaySales ?? statsData?.totalSales ?? 0;
  const netProfit = statsData?.netProfit ?? 0;
  const pairsSold = statsData?.pairsSold ?? statsData?.todayUnitsSold ?? 0;
  const khataBalance = statsData?.khataBalance ?? statsData?.totalDebt ?? statsData?.totalMarketDebt ?? 0;

  return (
    <div className="space-y-6">
      {/* Module Title & Industry Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-emerald-600/20">
            👟
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Footwear &amp; Shoes Mart Dashboard
              </h2>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 uppercase font-mono">
                Pakistani Sizes 6 - 11 • Euro 40 - 44
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">
              جوتے، سینڈلز اور پشاوری چپل کاؤنٹر — سائز وائز اسٹاک، بروکن سائز رن الرٹس اور برانڈ اینالیٹکس
            </p>
          </div>
        </div>

        {/* Quick Module Actions */}
        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            onClick={onAddProduct}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl border border-slate-200 dark:border-slate-700 transition flex items-center space-x-1.5 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>+ Add Shoe Model</span>
          </button>
          <button
            onClick={onOpenPos}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-600/25 transition flex items-center space-x-1.5 active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Shoe Counter POS</span>
          </button>
        </div>
      </div>

      {/* 4 High-Contrast KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Today's Sales (PKR) */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-600 to-emerald-700 text-white p-5 shadow-lg shadow-emerald-600/20 border border-emerald-500/30 flex flex-col justify-between min-h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
              Today's Sales (آج کی فروخت)
            </span>
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
              <Banknote className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black tracking-tight">
              {formatCurrency(todaySales)}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-emerald-100 font-bold">
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md bg-white/25 text-white">
                <TrendingUp className="w-3 h-3" />
                +14.2%
              </span>
              <span>vs yesterday</span>
            </div>
          </div>
        </div>

        {/* 2. Net Profit (PKR) */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between min-h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Net Profit (خالص منافع)
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatCurrency(netProfit)}
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="px-1.5 py-0.2 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
                32% Margin
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-normal">Est. realized profit</span>
            </div>
          </div>
        </div>

        {/* 3. Pairs Sold */}
        <div className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 p-5 shadow-xs flex flex-col justify-between min-h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
              Pairs Sold (فروخت شدہ جوڑے)
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-200/60 dark:bg-emerald-900/60 flex items-center justify-center text-lg">
              👟
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-950 dark:text-emerald-100 tracking-tight">
              {pairsSold} Pairs
            </div>
            <div className="mt-1 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
              Footwear pairs billed today
            </div>
          </div>
        </div>

        {/* 4. Khata Balance (Outstanding) */}
        <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-5 shadow-xs flex flex-col justify-between min-h-[135px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-900 dark:text-rose-300">
              Khata Balance کھاتہ (باقی ادھار)
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-200/60 dark:bg-rose-900/50 flex items-center justify-center text-rose-700 dark:text-rose-300">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-rose-950 dark:text-rose-100 tracking-tight">
              {formatCurrency(khataBalance)}
            </div>
            <div className="mt-1 text-[11px] font-bold text-rose-800 dark:text-rose-300">
              Live customer Udhar receivable
            </div>
          </div>
        </div>
      </div>

      {/* Color-Coded Timeframe Analytics Diagram (Today, Weekly, Monthly, Yearly) */}
      <TimeframeAnalyticsDiagram
        title="Footwear &amp; Shoes Cash Velocity Diagram"
        urduTitle="جوتے اور چپل کاؤنٹر مالیاتی تجزیہ"
        initialPeriod="today"
      />

      {/* Two Column Grid: Size Matrix Breakdown & Broken Runs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Live Footwear Size Run Matrix */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>Footwear Size Run Availability Matrix</span>
                <span className="text-[11px] text-slate-400">(سائز اسٹاک)</span>
              </h3>
              <p className="text-xs text-slate-500">Live pair count across sizes 6 to 11 in store inventory</p>
            </div>
            <span className="text-xs font-mono font-bold text-amber-600">Total: 218 Pairs</span>
          </div>

          <div className="space-y-3 pt-1">
            {shoeSizes.map((s, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{s.size}</span>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{s.count} Pairs</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        s.status === 'Best Seller'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : s.status === 'Critical Low'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      s.status === 'Critical Low'
                        ? 'bg-rose-500'
                        : s.status === 'Best Seller'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, (s.count / 70) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Quick Tip for Shoe Mart Owners */}
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start space-x-2 text-xs text-amber-900 dark:text-amber-200">
            <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Shoe Retail Tip:</strong> Order sizes 8 and 9 in 2x ratio compared to sizes 6 and 11 to prevent broken size runs from tying up your working capital.
            </span>
          </div>
        </div>

        {/* Right Column: Broken Size Run Alerts & Brand Turnover */}
        <div className="lg:col-span-5 space-y-6">
          {/* Broken Size Runs Alert Box */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Broken Size Run Alerts</span>
              </h3>
              <span className="text-[11px] font-bold text-rose-600">3 Models</span>
            </div>

            <div className="space-y-2.5">
              {brokenSizeRuns.map((b, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                      {b.title}
                    </span>
                    <span className="text-[10px] font-black text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full flex-shrink-0">
                      {b.action}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                    ⚠️ {b.remaining}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {b.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Brand Breakdown */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>Brand / Category Turnover</span>
              <span className="text-xs text-slate-500 font-normal">Today</span>
            </h3>

            <div className="space-y-2 text-xs">
              {brandBreakdown.map((b, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <div className="truncate max-w-[190px]">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{b.brand}</span>
                    <span className="text-[10px] text-slate-500">{b.pairs} pairs sold</span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-slate-900 dark:text-white">Rs. {b.revenue.toLocaleString()}</span>
                    <span className="block text-[10px] text-amber-600 font-bold">{b.share}% of total</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FootwearDashboard;
