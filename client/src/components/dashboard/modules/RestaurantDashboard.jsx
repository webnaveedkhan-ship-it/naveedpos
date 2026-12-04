import React, { useState } from 'react';
import { formatCurrency } from '../../../utils/currency';
import {
  Utensils,
  Coffee,
  Clock,
  Flame,
  PlusCircle,
  ShoppingBag,
  CheckCircle2,
  Receipt,
} from 'lucide-react';

const INITIAL_TABLES = [
  { id: 'T-1', zone: 'Family Hall', guests: 4, status: 'Eating', total: 3450, kot: 'KOT #108' },
  { id: 'T-2', zone: 'Family Hall', guests: 0, status: 'Vacant', total: 0, kot: 'Clean' },
  { id: 'T-3', zone: 'Main Counter', guests: 2, status: 'Ready', total: 1420, kot: 'KOT #109' },
  { id: 'T-4', zone: 'Garden Terrace', guests: 6, status: 'Cooking', total: 4850, kot: 'KOT #110' },
  { id: 'T-5', zone: 'Main Counter', guests: 0, status: 'Vacant', total: 0, kot: 'Clean' },
  { id: 'T-6', zone: 'VIP Cabin', guests: 8, status: 'Cooking', total: 6900, kot: 'KOT #111' },
];

const NEXT_STATUS = {
  Vacant: 'Cooking',
  Cooking: 'Ready',
  Ready: 'Eating',
  Eating: 'Vacant',
};

const RestaurantDashboard = ({ statsData, onAddProduct, onOpenPos }) => {
  const [tables, setTables] = useState(INITIAL_TABLES);
  const [tokens] = useState([
    { token: 'Token #41', type: 'Takeaway', items: '2x Zinger Meal + Mint Margarita', status: 'Ready' },
    { token: 'Token #42', type: 'Delivery', items: '1kg Mutton Shinwari Karahi + 4 Naan', status: 'Cooking' },
    { token: 'Token #43', type: 'Takeaway', items: '2x Chicken Dum Biryani (Double)', status: 'Preparing' },
  ]);

  const cycleTableStatus = (tableId) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id !== tableId) return t;
        const next = NEXT_STATUS[t.status] || 'Vacant';
        return {
          ...t,
          status: next,
          total: next === 'Vacant' ? 0 : t.total || 1850,
          guests: next === 'Vacant' ? 0 : t.guests || 4,
          kot: next === 'Vacant' ? 'Clean' : t.kot === 'Clean' ? `KOT #${Math.floor(112 + Math.random() * 20)}` : t.kot,
        };
      })
    );
  };

  const activeTablesCount = tables.filter((t) => t.status !== 'Vacant').length;
  const todaySales = statsData?.todaySales ?? statsData?.totalSales ?? 0;

  return (
    <div className="space-y-6 overflow-x-hidden min-w-0">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-orange-500/10 via-red-600/5 to-transparent border border-orange-500/20 rounded-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-orange-500/20 flex-shrink-0">
            🍽️
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Restaurant, Cafe &amp; Fast Food Dashboard
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-700 dark:text-orange-300 uppercase font-mono">
                KOT • Dine-In Tables • Tokens
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              ریسٹورنٹ اور کیفے کاؤنٹر — کچن آرڈر ٹکٹ (KOT)، ڈائن ان ٹیبلز، ٹیک اوے ٹوکن اور مینیو موڈیفائرز
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            type="button"
            onClick={onAddProduct}
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Menu Dish</span>
          </button>
          <button
            type="button"
            onClick={onOpenPos}
            className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-orange-400" />
            <span>Open Table / KOT POS</span>
          </button>
        </div>
      </div>

      {/* 4 Restaurant Domain KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Kitchen Orders Today</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            186 KOTs
          </div>
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {todaySales > 0 ? `${formatCurrency(todaySales)} revenue` : 'Avg 18 min prep time'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Active Dine-In Tables</span>
            <Utensils className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            {activeTablesCount} / {tables.length} Busy
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Tap any table below to cycle status
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Top Menu Item</span>
            <Coffee className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            Shinwari Karahi
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            48 Half / Full portions billed
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Takeaway &amp; Delivery</span>
            <Receipt className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            72 Tokens
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Zero kitchen slip bottlenecks
          </div>
        </div>
      </div>

      {/* Interactive Table Grid + Takeaway Token Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Utensils className="w-4 h-4 text-orange-500" />
              <span>Live Dine-In Table Floor (کلک کر کے اسٹیٹس بدلیں)</span>
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              Click table to update status
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {tables.map((t) => {
              const style =
                t.status === 'Vacant'
                  ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  : t.status === 'Cooking'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  : t.status === 'Ready'
                  ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200'
                  : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200';

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => cycleTableStatus(t.id)}
                  className={`p-3 rounded-xl border text-left transition active:scale-95 space-y-1 ${style}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm">{t.id}</span>
                    <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-white/70 dark:bg-slate-900/70">
                      {t.status}
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 truncate">{t.zone}</div>
                  <div className="flex items-center justify-between text-[11px] font-mono pt-1">
                    <span>{t.kot}</span>
                    <span className="font-bold">{t.total > 0 ? formatCurrency(t.total) : 'Available'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            <span>Takeaway &amp; Kitchen Token Queue (KOT)</span>
          </h3>

          <div className="space-y-2.5">
            {tokens.map((tk) => (
              <div
                key={tk.token}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900 dark:text-white">{tk.token}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300">
                      {tk.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">{tk.items}</p>
                </div>
                <span
                  className={`text-[10px] font-black px-2 py-1 rounded-lg flex items-center gap-1 flex-shrink-0 ${
                    tk.status === 'Ready'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{tk.status}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
