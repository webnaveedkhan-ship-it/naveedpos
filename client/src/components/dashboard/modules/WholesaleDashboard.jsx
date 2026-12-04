import React, { useState } from 'react';
import { formatCurrency } from '../../../utils/currency';
import {
  Truck,
  Box,
  Calculator,
  BookOpen,
  PlusCircle,
  ShoppingBag,
  MapPin,
} from 'lucide-react';

const WholesaleDashboard = ({ statsData, onAddProduct, onOpenPos }) => {
  const [cartonsCount, setCartonsCount] = useState(5);
  const [piecesPerCarton, setPiecesPerCarton] = useState(24);
  const [cartonRate, setCartonRate] = useState(33600);

  const totalPieces = Math.max(0, Number(cartonsCount || 0)) * Math.max(1, Number(piecesPerCarton || 1));
  const totalBill = Math.max(0, Number(cartonsCount || 0)) * Math.max(0, Number(cartonRate || 0));
  const perPieceCost = Math.round(Number(cartonRate || 0) / Math.max(1, Number(piecesPerCarton || 1)));

  const dispatches = [
    { bilty: 'BLT-88412', party: 'Bismillah Cash & Carry', route: 'Peshawar GT Road', cartons: '18 Cartons', status: 'In Transit' },
    { bilty: 'BLT-88415', party: 'Al-Rehman Supermart', route: 'Lahore Akbari Mandi', cartons: '24 Cartons', status: 'Gate Pass Issued' },
    { bilty: 'BLT-88419', party: 'Madina Traders', route: 'Multan Cargo Adda', cartons: '12 Cartons', status: 'Delivered' },
  ];

  const todaySales = statsData?.todaySales ?? statsData?.totalSales ?? 0;

  return (
    <div className="space-y-6 overflow-x-hidden min-w-0">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-amber-500/10 via-orange-600/5 to-transparent border border-amber-500/20 rounded-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-amber-500/20 flex-shrink-0">
            📦
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Wholesale &amp; FMCG Distribution Dashboard
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 uppercase font-mono">
                Master Cartons • Party Rate • Bilties
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              ہول سیل و ڈسٹری بیوشن — کارٹن و پیس ریٹ، پارٹی کھاتہ (سابقہ بقایا)، بلٹی نمبر اور روٹ ڈلیوری ٹریکر
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            type="button"
            onClick={onAddProduct}
            className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Master Carton</span>
          </button>
          <button
            type="button"
            onClick={onOpenPos}
            className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
            <span>B2B Dispatch Counter</span>
          </button>
        </div>
      </div>

      {/* 4 Wholesale Domain KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Master Cartons Dispatched</span>
            <Box className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            54 Cartons
          </div>
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {todaySales > 0 ? `${formatCurrency(todaySales)} billed` : '1,140 shelf packs unboxed'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Active Bilties &amp; Gate Passes</span>
            <Truck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            12 Bilties
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Lahore • Peshawar • Multan
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Pricing Mode</span>
            <Calculator className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            Party / Retail
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            1-click wholesale toggle in POS
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Dealer Khata Accounts</span>
            <BookOpen className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            28 Dealers
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Previous balance printed on bills
          </div>
        </div>
      </div>

      {/* Interactive Carton Calculator + Bilty Dispatch Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Calculator className="w-4 h-4 text-amber-500" />
            <span>Quick Carton-to-Piece Calculator (کارٹن حساب)</span>
          </h3>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">Cartons</label>
              <input
                type="number"
                min="1"
                value={cartonsCount}
                onChange={(e) => setCartonsCount(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">Pcs / Carton</label>
              <input
                type="number"
                min="1"
                value={piecesPerCarton}
                onChange={(e) => setPiecesPerCarton(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1">Carton Rate</label>
              <input
                type="number"
                min="0"
                value={cartonRate}
                onChange={(e) => setCartonRate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Total Packs</span>
              <span className="text-sm font-black text-slate-900 dark:text-white">{totalPieces} pcs</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Unit Rate</span>
              <span className="text-sm font-black text-amber-700 dark:text-amber-300">{formatCurrency(perPieceCost)}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Party Bill</span>
              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(totalBill)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-500" />
            <span>B2B Transport &amp; Bilty Dispatch Log (بلٹی ٹریکنگ)</span>
          </h3>

          <div className="space-y-2.5">
            {dispatches.map((d) => (
              <div
                key={d.bilty}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-black text-amber-700 dark:text-amber-300">{d.bilty}</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{d.party}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    <span>{d.route} • {d.cartons}</span>
                  </div>
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 self-start sm:self-center flex-shrink-0">
                  {d.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WholesaleDashboard;
