import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  Flame,
  RefreshCw,
  Clock,
  ArrowUpRight,
  ShoppingCart,
  Zap,
  BarChart2,
  Receipt,
  Banknote,
  Sparkles,
} from 'lucide-react';
import { formatCurrency } from '../../utils/currency';

const HourlySalesVelocityCard = ({
  timeseries = [],
  activePeriod = 'today',
  onRefresh = () => {},
  isRefreshing = false,
  lastSyncedAt = null,
  stats = {},
}) => {
  const [activeMetricView, setActiveMetricView] = useState('both'); // 'both' | 'sales' | 'profit'
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const safeSeries = Array.isArray(timeseries) ? timeseries : [];

  // Calculate totals and peak metrics
  const totalSales = safeSeries.reduce((sum, item) => sum + Number(item.revenue || 0), 0);
  const totalProfit = safeSeries.reduce((sum, item) => sum + Number(item.profit || 0), 0);
  const totalOrders = safeSeries.reduce((sum, item) => sum + Number(item.orders || 0), 0);

  const hasSales = totalSales > 0;

  // Identify peak velocity slot
  const peakSlot = safeSeries.reduce((max, item) => {
    return Number(item.revenue || 0) > Number(max?.revenue || 0) ? item : max;
  }, safeSeries[0] || null);

  const maxRevenue = Math.max(1, ...safeSeries.map((item) => Number(item.revenue || 0)));

  // Average Bill Value
  const effectiveOrders = totalOrders > 0 ? totalOrders : Number(stats?.orderCount || 0);
  const avgOrderValue =
    effectiveOrders > 0 ? Math.round(totalSales / effectiveOrders) : Number(stats?.averageOrderValue || 0);

  // Overall Margin
  const profitMargin =
    totalSales > 0 ? Math.round((totalProfit / totalSales) * 1000) / 10 : Number(stats?.profitMargin || 0);

  // Period-specific labels
  const getHeaderInfo = () => {
    switch (activePeriod) {
      case 'this_week':
        return {
          title: 'Weekly Sales & Profit Trajectory (Mon - Sun)',
          urduTitle: 'ہفتہ وار سیلز اور منافع کی رفتار',
          subtitle: 'Daily revenue totals and net margin split across the operational week',
          peakPrefix: 'Peak Day',
        };
      case 'this_month':
        return {
          title: 'Monthly Revenue & Profit Curve (This Month)',
          urduTitle: 'ماہانہ سیلز اور نیٹ منافع کی تفصیل',
          subtitle: 'Cumulative day-by-day turnover for the active calendar month',
          peakPrefix: 'Peak Date',
        };
      case 'custom':
        return {
          title: 'Sales & Profit Curve (Custom Date Range)',
          urduTitle: 'مقررہ تاریخ کی سیلز اور منافع',
          subtitle: 'Filtered date range sales and net profit trajectory',
          peakPrefix: 'Peak Period',
        };
      case 'today':
      default:
        return {
          title: 'Hourly Sales Velocity (Today)',
          urduTitle: 'گھنٹہ وار سیلز اور کاؤنٹر ویلوسٹی',
          subtitle: 'Hourly turnover velocity across counter checkouts',
          peakPrefix: 'Peak Rush',
        };
    }
  };

  const headerInfo = getHeaderInfo();

  // Formatted last synced time
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('en-PK', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs relative overflow-hidden transition-all duration-300">
      {/* Top Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span>{headerInfo.title}</span>
            </h3>

            {/* Urdu Title Label */}
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 font-urdu hidden sm:inline-block">
              {headerInfo.urduTitle}
            </span>

            {/* Auto-Updating Live Badge */}
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Live Auto-Sync</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <p>{headerInfo.subtitle}</p>
            {formattedSyncTime && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                <Clock className="w-3 h-3" />
                Synced: {formattedSyncTime}
              </span>
            )}
          </div>
        </div>

        {/* Action Controls & Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Peak Rush Pill (if sales recorded) */}
          {hasSales && peakSlot && Number(peakSlot.revenue || 0) > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/80 text-amber-800 dark:text-amber-300 font-bold shadow-xs">
              <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse flex-shrink-0" />
              <span className="truncate">
                {headerInfo.peakPrefix}: <span className="font-black">{peakSlot.label}</span> (
                {formatCurrency(peakSlot.revenue)})
              </span>
            </div>
          )}

          {/* Metric View Toggle (Both / Sales / Profit) */}
          <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200/60 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveMetricView('both')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                activeMetricView === 'both'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setActiveMetricView('sales')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                activeMetricView === 'sales'
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-brand-600 dark:text-brand-400 hover:text-brand-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-brand-500" />
              Sales
            </button>
            <button
              type="button"
              onClick={() => setActiveMetricView('profit')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                activeMetricView === 'profit'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-600 dark:text-emerald-400 hover:text-emerald-700'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Profit
            </button>
          </div>

          {/* Manual Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            title="Refresh analytics instantly"
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand-600' : ''}`} />
          </button>

          {/* Link to Detailed Analytics */}
          <Link
            to="/reports"
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 flex items-center gap-1 ml-1"
          >
            <span>Detailed Analytics</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 4-Stat Micro-Metric Velocity Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            {headerInfo.peakPrefix}
          </span>
          <div className="text-sm font-black text-slate-900 dark:text-white truncate">
            {hasSales && peakSlot?.revenue > 0 ? (
              <span className="text-amber-600 dark:text-amber-400">{peakSlot.label}</span>
            ) : (
              <span className="text-slate-400 font-medium">No sales yet</span>
            )}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            {hasSales && peakSlot?.revenue > 0 ? formatCurrency(peakSlot.revenue) : 'Awaiting POS bills'}
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            Bills Ringed Up
          </span>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {effectiveOrders} <span className="text-xs font-semibold text-slate-400">checkouts</span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Total counter bills today
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            Avg Basket (AOV)
          </span>
          <div className="text-sm font-black text-brand-600 dark:text-brand-400">
            {formatCurrency(avgOrderValue)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Per customer checkout
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            Net Margin Velocity
          </span>
          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
            {profitMargin}%
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Net profit: {formatCurrency(totalProfit)}
          </span>
        </div>
      </div>

      {/* Main Dynamic Bar Chart Area */}
      <div className="relative pt-6 pb-2">
        {/* Subtle Horizontal Grid Guidelines */}
        <div className="absolute inset-x-0 top-6 bottom-10 flex flex-col justify-between pointer-events-none opacity-40">
          <div className="border-b border-dashed border-slate-200 dark:border-slate-800 w-full" />
          <div className="border-b border-dashed border-slate-200 dark:border-slate-800 w-full" />
          <div className="border-b border-slate-200 dark:border-slate-800 w-full" />
        </div>

        {/* Bars Container */}
        <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 px-2 sm:px-4 relative z-10">
          {safeSeries.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center mb-3 text-brand-600 dark:text-brand-400">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Ready for Today&apos;s Retail Rush
              </p>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Counter checkouts will automatically plot live hourly turnover velocity here as sales are completed.
              </p>
              <Link
                to="/pos"
                className="mt-4 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition flex items-center gap-2"
              >
                <Banknote className="w-3.5 h-3.5" />
                <span>Ring Up First POS Bill</span>
              </Link>
            </div>
          ) : (
            safeSeries.map((d, idx) => {
              const revVal = Number(d.revenue || 0);
              const profitVal = Number(d.profit || 0);
              const isPeak = d.isPeak && revVal > 0;
              const isHovered = hoveredIndex === idx;

              // Proportional Heights (Max 150px)
              const revHeight = hasSales ? Math.max(6, Math.round((revVal / maxRevenue) * 140)) : 6;
              const profitHeight = hasSales
                ? Math.max(4, Math.round((Math.max(0, profitVal) / maxRevenue) * 140))
                : 4;

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                >
                  {/* Floating Tooltip */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute -top-24 bg-slate-900 text-white rounded-xl py-2 px-3 pointer-events-none whitespace-nowrap shadow-2xl z-30 border border-slate-700 text-[11px] min-w-[130px]"
                      >
                        <div className="font-black text-brand-300 flex items-center justify-between gap-2 border-b border-slate-800 pb-1 mb-1">
                          <span>{d.label}</span>
                          {isPeak && <span className="text-[10px] text-amber-400 font-extrabold">🔥 PEAK</span>}
                        </div>
                        <div className="flex justify-between gap-3 text-slate-200">
                          <span>Sales:</span>
                          <span className="font-bold text-white">{formatCurrency(revVal)}</span>
                        </div>
                        <div className="flex justify-between gap-3 text-emerald-400">
                          <span>Profit:</span>
                          <span className="font-bold">{formatCurrency(profitVal)}</span>
                        </div>
                        {d.orders !== undefined && (
                          <div className="flex justify-between gap-3 text-slate-400 text-[10px] pt-0.5 border-t border-slate-800 mt-1">
                            <span>Bills:</span>
                            <span className="font-semibold">{d.orders} orders</span>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Peak Hour Visual Pill */}
                  {isPeak && (
                    <div className="mb-1 px-1.5 py-0.5 rounded-md bg-amber-500 text-white text-[9px] font-black uppercase tracking-wider shadow-xs animate-bounce">
                      Peak
                    </div>
                  )}

                  {/* Dual Column Bars */}
                  <div
                    className={`flex items-end gap-1 w-full max-w-[44px] justify-center transition-transform duration-200 ${
                      isHovered ? 'scale-105' : ''
                    }`}
                  >
                    {/* Revenue Bar */}
                    {(activeMetricView === 'both' || activeMetricView === 'sales') && (
                      <div
                        className={`flex-1 rounded-t-lg transition-all duration-500 shadow-xs ${
                          isPeak
                            ? 'bg-gradient-to-t from-brand-700 via-brand-600 to-indigo-400 shadow-md shadow-brand-500/20'
                            : revVal > 0
                            ? 'bg-gradient-to-t from-brand-600 to-brand-400 hover:from-brand-700 hover:to-brand-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                        style={{ height: `${revHeight}px` }}
                      />
                    )}

                    {/* Profit Bar */}
                    {(activeMetricView === 'both' || activeMetricView === 'profit') && (
                      <div
                        className={`flex-1 rounded-t-lg transition-all duration-500 shadow-xs ${
                          profitVal > 0
                            ? 'bg-gradient-to-t from-emerald-600 to-teal-400 hover:from-emerald-700 hover:to-teal-500 shadow-sm shadow-emerald-500/20'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                        style={{ height: `${profitHeight}px` }}
                      />
                    )}
                  </div>

                  {/* Bottom Hour Label */}
                  <div className="mt-2.5 text-center w-full">
                    <span
                      className={`text-[10px] sm:text-xs block truncate ${
                        isPeak
                          ? 'font-black text-brand-600 dark:text-brand-400'
                          : revVal > 0
                          ? 'font-bold text-slate-800 dark:text-slate-200'
                          : 'font-medium text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {d.label}
                    </span>

                    {/* Compact amount underneath for clarity */}
                    {revVal > 0 && (
                      <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block truncate">
                        {revVal >= 1000 ? `${(revVal / 1000).toFixed(1)}k` : revVal}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Zero Sales Guidance Banner (Shown when day is just starting) */}
      {!hasSales && (
        <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
            <span className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex-shrink-0">
              <Zap className="w-3.5 h-3.5" />
            </span>
            <span>
              Real-time velocity will plot automatically across the 8 retail time slots as POS sales are completed.
            </span>
          </div>

          <Link
            to="/pos"
            className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-xs transition flex items-center gap-1.5 flex-shrink-0"
          >
            <Banknote className="w-3.5 h-3.5" />
            <span>Open POS Terminal</span>
          </Link>
        </div>
      )}
    </div>
  );
};

export default HourlySalesVelocityCard;
