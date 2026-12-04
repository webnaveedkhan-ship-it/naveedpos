import React, { useState } from 'react';
import { formatCurrency } from '../../../utils/currency';
import {
  Sparkles,
  Palette,
  AlertTriangle,
  PlusCircle,
  ShoppingBag,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

const CosmeticsDashboard = ({ statsData, onAddProduct, onOpenPos }) => {
  const [selectedShade, setSelectedShade] = useState('Shade 01 - Nude Pink');

  const shadeSwatches = [
    { name: 'Shade 01 - Nude Pink', hex: '#e2a39b', stock: 18, velocity: 'Best Seller' },
    { name: 'Shade 04 - Ruby Red', hex: '#b91c1c', stock: 24, velocity: 'Fast Moving' },
    { name: 'Shade 07 - Mocha', hex: '#7c4d3e', stock: 12, velocity: 'Optimal' },
    { name: 'Ivory 01 - Fair Base', hex: '#f3d8c7', stock: 9, velocity: 'Restock Soon' },
    { name: 'Warm Honey 03', hex: '#d19c6b', stock: 15, velocity: 'Optimal' },
  ];

  const categoryBreakdown = [
    { category: 'Liquid Lipsticks & Glosses', units: 78, revenue: 117000, share: 38 },
    { category: 'HD Foundations & Concealers', units: 52, revenue: 135200, share: 32 },
    { category: 'Skincare Serums & Sunblocks', units: 48, revenue: 96000, share: 20 },
    { category: 'Eye Palettes & Mascaras', units: 36, revenue: 54000, share: 10 },
  ];

  const batchAlerts = [
    {
      product: 'Rivaj UK HD Matte Concealer (Shade 02)',
      batch: 'Lot #RV-441',
      status: '28 Days PAO / Stock Low (3 left)',
      severity: 'WARNING',
    },
    {
      product: 'Vitamin C Brightening Drops 30ml',
      batch: 'Lot #VC-118',
      status: 'Expires in 42 Days — Discount 15%',
      severity: 'INFO',
    },
  ];

  const todaySales = statsData?.todaySales ?? statsData?.totalSales ?? 0;
  const unitsSold = statsData?.unitsSold ?? statsData?.todayUnitsSold ?? 214;

  return (
    <div className="space-y-6 overflow-x-hidden min-w-0">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-pink-500/10 via-rose-600/5 to-transparent border border-pink-500/20 rounded-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-pink-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-pink-500/20 flex-shrink-0">
            💄
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Cosmetics &amp; Beauty Studio Dashboard
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-700 dark:text-pink-300 uppercase font-mono">
                Shade Swatches &amp; PAO Batches
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              کاسمیٹکس اور بیوٹی لاؤنج — میک اپ شیڈ میٹرکس، بیچ ایکسپائری اور سیلون کھاتہ مینجمنٹ
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            type="button"
            onClick={onAddProduct}
            className="px-3.5 py-2 bg-pink-600 hover:bg-pink-500 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Cosmetic SKU</span>
          </button>
          <button
            type="button"
            onClick={onOpenPos}
            className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-pink-400" />
            <span>Beauty Counter POS</span>
          </button>
        </div>
      </div>

      {/* 4 Cosmetics Domain KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Cosmetic Units Sold</span>
            <Sparkles className="w-4 h-4 text-pink-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {unitsSold} Units
          </div>
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {todaySales > 0 ? `${formatCurrency(todaySales)} billed` : '48% avg skincare margin'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Top Shade Sold</span>
            <Palette className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-pink-600 dark:text-pink-400">
            Shade 01 / 04
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            42% of lip &amp; base makeup demand
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Sealed Lot Guarantee</span>
            <ShieldCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            100% Tracked
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            PAO shelf life &amp; shade exchange ready
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Beauty Parlor Khata</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            12 Salons
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Active bridal &amp; salon accounts
          </div>
        </div>
      </div>

      {/* Shade Matrix + Category Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Palette className="w-4 h-4 text-pink-500" />
              <span>Interactive Shade Matrix (شیڈ میٹرکس)</span>
            </h3>
            <span className="text-[11px] font-bold text-pink-600 dark:text-pink-400">
              Selected: {selectedShade}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shadeSwatches.map((sh) => {
              const active = selectedShade === sh.name;
              return (
                <button
                  key={sh.name}
                  type="button"
                  onClick={() => setSelectedShade(sh.name)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                    active
                      ? 'bg-pink-50 dark:bg-pink-950/50 border-pink-400 dark:border-pink-700 ring-1 ring-pink-500/40'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full border border-white/60 shadow-sm flex-shrink-0"
                      style={{ backgroundColor: sh.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {sh.name}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {sh.stock} pcs in drawer
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-pink-600 dark:text-pink-400 border border-pink-200 dark:border-pink-800 flex-shrink-0">
                    {sh.velocity}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span>Category Revenue &amp; Batch Watchdog</span>
          </h3>

          <div className="space-y-2.5">
            {categoryBreakdown.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{cat.category}</span>
                  <span className="font-mono font-bold text-pink-600 dark:text-pink-400">
                    {formatCurrency(cat.revenue)} ({cat.units} pcs)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-pink-500 rounded-full" style={{ width: `${cat.share}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {batchAlerts.map((b) => (
              <div
                key={b.batch}
                className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">{b.product}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{b.batch}</div>
                </div>
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 flex-shrink-0">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CosmeticsDashboard;
