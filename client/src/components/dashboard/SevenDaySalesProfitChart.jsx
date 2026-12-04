import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, TrendingUp, DollarSign, Calendar, Sparkles } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';

const SevenDaySalesProfitChart = ({ data = [], isLoading = false }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  // Fallback template for 7 days if empty
  const defaultDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const safeData =
    Array.isArray(data) && data.length > 0
      ? data
      : Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return {
            date: d.toISOString().slice(0, 10),
            day: defaultDays[d.getDay()],
            label: defaultDays[d.getDay()],
            shortDate: d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }),
            sales: 0,
            revenue: 0,
            profit: 0,
            netProfit: 0,
            expenses: 0,
            orders: 0,
            isToday: i === 6,
          };
        });

  // Totals over the 7-day period
  const totalSales = safeData.reduce((sum, item) => sum + Number(item.sales ?? item.revenue ?? 0), 0);
  const totalProfit = safeData.reduce((sum, item) => sum + Number(item.profit ?? item.netProfit ?? 0), 0);
  const totalOrders = safeData.reduce((sum, item) => sum + Number(item.orders ?? 0), 0);
  const marginPercent = totalSales > 0 ? Math.round((totalProfit / totalSales) * 1000) / 10 : 0;

  // Max value for scaling
  const maxSales = Math.max(
    1,
    ...safeData.map((d) => Math.max(Number(d.sales ?? d.revenue ?? 0), Number(d.profit ?? d.netProfit ?? 0)))
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs relative overflow-hidden transition-all duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-1">
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400">
                <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <span>7-Day Sales vs. Net Profit Performance</span>
            </h3>

            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 font-urdu hidden sm:inline-block">
              گزشتہ 7 دنوں کی سیلز اور خالص منافع
            </span>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Daily gross revenue compared against net take-home margin (after cost of goods &amp; expenses)
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-3 text-xs font-bold flex-shrink-0">
          <span className="flex items-center gap-1.5 text-brand-600 dark:text-brand-400">
            <span className="w-3 h-3 rounded-md bg-gradient-to-t from-brand-600 to-indigo-400 inline-block shadow-sm" />
            <span>Sales (آمدنی)</span>
          </span>
          <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
            <span className="w-3 h-3 rounded-md bg-gradient-to-t from-emerald-600 to-teal-400 inline-block shadow-sm" />
            <span>Net Profit (خالص منافع)</span>
          </span>
        </div>
      </div>

      {/* 4-Stat 7-Day Performance Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            7-Day Gross Sales
          </span>
          <div className="text-sm font-black text-brand-600 dark:text-brand-400">
            {formatCurrency(totalSales)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Across counter checkouts
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            7-Day Net Profit
          </span>
          <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalProfit)}
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Net take-home cash
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            Average Net Margin
          </span>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {marginPercent}%
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Profit margin ratio
          </span>
        </div>

        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 rounded-xl p-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">
            Bills Checked Out
          </span>
          <div className="text-sm font-black text-slate-900 dark:text-white">
            {totalOrders} <span className="text-xs font-semibold text-slate-400">orders</span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
            Processed in 7 days
          </span>
        </div>
      </div>

      {/* Main Bar Chart Container */}
      <div className="relative pt-6 pb-2">
        {/* Subtle Horizontal Gridlines */}
        <div className="absolute inset-x-0 top-6 bottom-12 flex flex-col justify-between pointer-events-none opacity-40">
          <div className="border-b border-dashed border-slate-200 dark:border-slate-800 w-full" />
          <div className="border-b border-dashed border-slate-200 dark:border-slate-800 w-full" />
          <div className="border-b border-dashed border-slate-200 dark:border-slate-800 w-full" />
        </div>

        {/* 7 Columns */}
        <div className="h-48 sm:h-52 flex items-end justify-between gap-2 sm:gap-4 px-2 sm:px-4 relative z-10">
          {safeData.map((d, idx) => {
            const salesVal = Number(d.sales ?? d.revenue ?? 0);
            const profitVal = Number(d.profit ?? d.netProfit ?? 0);
            const isHovered = hoveredIdx === idx;
            const isToday = Boolean(d.isToday);

            // Calculate heights (max 140px)
            const salesHeight = totalSales > 0 ? Math.max(6, Math.round((salesVal / maxSales) * 140)) : 6;
            const profitHeight = totalSales > 0 ? Math.max(4, Math.round((Math.max(0, profitVal) / maxSales) * 140)) : 4;

            return (
              <div
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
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
                        <span>{d.shortDate || d.label}</span>
                        {isToday && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500 text-slate-950 font-black">
                            TODAY
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between gap-3 text-slate-200">
                        <span>Sales:</span>
                        <span className="font-bold text-white">{formatCurrency(salesVal)}</span>
                      </div>
                      <div className="flex justify-between gap-3 text-emerald-400">
                        <span>Net Profit:</span>
                        <span className="font-bold">{formatCurrency(profitVal)}</span>
                      </div>
                      {d.expenses > 0 && (
                        <div className="flex justify-between gap-3 text-rose-400 text-[10px]">
                          <span>Expenses:</span>
                          <span>{formatCurrency(d.expenses)}</span>
                        </div>
                      )}
                      <div className="flex justify-between gap-3 text-slate-400 text-[10px] pt-0.5 border-t border-slate-800 mt-1">
                        <span>Bills:</span>
                        <span className="font-semibold">{d.orders || 0} orders</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Today Pill */}
                {isToday && (
                  <div className="mb-1 px-1.5 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[9px] font-black uppercase tracking-wider shadow-xs">
                    Today
                  </div>
                )}

                {/* Dual Column Bars */}
                <div
                  className={`flex items-end gap-1 w-full max-w-[40px] justify-center transition-transform duration-200 ${
                    isHovered ? 'scale-105' : ''
                  }`}
                >
                  {/* Sales Bar */}
                  <div
                    className={`flex-1 rounded-t-lg transition-all duration-500 shadow-xs ${
                      salesVal > 0
                        ? 'bg-gradient-to-t from-brand-600 to-indigo-400 hover:from-brand-700 hover:to-indigo-500 shadow-sm shadow-brand-500/20'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    style={{ height: `${salesHeight}px` }}
                  />

                  {/* Net Profit Bar */}
                  <div
                    className={`flex-1 rounded-t-lg transition-all duration-500 shadow-xs ${
                      profitVal > 0
                        ? 'bg-gradient-to-t from-emerald-600 to-teal-400 hover:from-emerald-700 hover:to-teal-500 shadow-sm shadow-emerald-500/20'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    style={{ height: `${profitHeight}px` }}
                  />
                </div>

                {/* Bottom Day & Date Label */}
                <div className="mt-2.5 text-center w-full">
                  <span
                    className={`text-[11px] block truncate ${
                      isToday
                        ? 'font-black text-emerald-600 dark:text-emerald-400'
                        : salesVal > 0
                        ? 'font-bold text-slate-800 dark:text-slate-200'
                        : 'font-medium text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {d.day || d.label}
                  </span>

                  <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 block truncate">
                    {d.shortDate || d.date?.slice(5)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SevenDaySalesProfitChart;
