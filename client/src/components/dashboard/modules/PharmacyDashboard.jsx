import React, { useState } from 'react';
import { formatCurrency } from '../../../utils/currency';
import {
  Pill,
  ShieldAlert,
  Clock,
  CheckCircle2,
  PlusCircle,
  ShoppingBag,
  Search,
  Layers,
} from 'lucide-react';

const SALT_FORMULAS = [
  {
    salt: 'Paracetamol 500mg + Caffeine',
    brands: 'Panadol Extra, Calpol, Disprol',
    stock: '24 Boxes / 240 Strips',
    batch: 'Batch #B-901 • Exp 12/2027',
    status: 'Healthy',
  },
  {
    salt: 'Amoxicillin + Clavulanic Acid 625mg',
    brands: 'Augmentin, Calamox, Amoxil',
    stock: '18 Boxes / 42 Strips',
    batch: 'Batch #AG-204 • Exp 09/2027',
    status: 'Optimal',
  },
  {
    salt: 'Omeprazole 20mg / Esomeprazole',
    brands: 'Risek, Nexum, Omega',
    stock: '15 Boxes / 38 Strips',
    batch: 'Batch #R-118 • Exp 08/2027',
    status: 'Fast Moving',
  },
];

const PharmacyDashboard = ({ statsData, onAddProduct, onOpenPos }) => {
  const [saltQuery, setSaltQuery] = useState('');

  const filteredSalts = SALT_FORMULAS.filter(
    (s) =>
      !saltQuery.trim() ||
      s.salt.toLowerCase().includes(saltQuery.toLowerCase()) ||
      s.brands.toLowerCase().includes(saltQuery.toLowerCase())
  );

  const expiryLots = [
    {
      name: 'Cetirizine 10mg Anti-Allergy (Batch #CT-09)',
      expiry: 'Expires in 22 Days',
      qty: '14 Strips',
      action: 'Return to Distributor',
      expired: false,
    },
    {
      name: 'Amoxicillin Suspension 125mg/5ml (Expired Demo Lot)',
      expiry: 'EXPIRED Batch — Blocked at POS',
      qty: '2 Bottles',
      action: 'Quarantined',
      expired: true,
    },
  ];

  const todaySales = statsData?.todaySales ?? statsData?.totalSales ?? 0;

  return (
    <div className="space-y-6 overflow-x-hidden min-w-0">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-gradient-to-r from-cyan-500/10 via-sky-600/5 to-transparent border border-cyan-500/20 rounded-2xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-600 text-white flex items-center justify-center font-black text-xl shadow-md shadow-cyan-500/20 flex-shrink-0">
            💊
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Pharmacy &amp; Medical Store Dashboard
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 uppercase font-mono">
                Rx Salts • Box / Strip / Loose • Expiry Lock
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-sans">
              فارمیسی و میڈیکل اسٹور — سالٹ فارمولا سرچ، بیچ ایکسپائری بلاک، ڈبہ/پتہ/گولی ریٹ اور مریض کھاتہ
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0">
          <button
            type="button"
            onClick={onAddProduct}
            className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>+ Add Medicine SKU</span>
          </button>
          <button
            type="button"
            onClick={onOpenPos}
            className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 active:scale-95"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pharmacy Rx Counter</span>
          </button>
        </div>
      </div>

      {/* 4 Pharmacy Domain KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Rx Prescriptions Billed</span>
            <Pill className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            148 Rx Bills
          </div>
          <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            {todaySales > 0 ? `${formatCurrency(todaySales)} revenue` : 'Box, Strip & Loose Tab Dispense'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Expired Batch Lock</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            Active Block
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Zero expired medicines billed at POS
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Near-Expiry Alert (&lt;30d)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400">
            2 Batches
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Ready for distributor return
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold">
            <span>Unit Breakdown Mode</span>
            <Layers className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
            Box / Strip / Tab
          </div>
          <div className="text-[11px] font-medium text-slate-500">
            Auto-calculates tablet unit price
          </div>
        </div>
      </div>

      {/* Salt Substitute Finder + Batch Expiry Watchdog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Pill className="w-4 h-4 text-cyan-500" />
              <span>Generic Salt &amp; Substitute Lookup (فارمولا سرچ)</span>
            </h3>
            <div className="relative w-full sm:w-52">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={saltQuery}
                onChange={(e) => setSaltQuery(e.target.value)}
                placeholder="Search salt / brand..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredSalts.map((s) => (
              <div
                key={s.salt}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-cyan-700 dark:text-cyan-300">{s.salt}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                    Brands: <strong className="text-slate-800 dark:text-slate-200">{s.brands}</strong>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 mt-0.5">{s.batch}</div>
                </div>
                <div className="text-left sm:text-right flex-shrink-0">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">{s.stock}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>{s.status}</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>Regulatory Batch Expiry Watchdog</span>
          </h3>

          <div className="space-y-3">
            {expiryLots.map((lot) => (
              <div
                key={lot.name}
                className={`p-3.5 rounded-xl border space-y-1.5 ${
                  lot.expired
                    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
                    : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                }`}
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">{lot.name}</div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className={lot.expired ? 'font-black text-rose-600 dark:text-rose-400' : 'font-bold text-amber-700 dark:text-amber-300'}>
                    {lot.expiry}
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">{lot.qty}</span>
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Status: {lot.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PharmacyDashboard;
