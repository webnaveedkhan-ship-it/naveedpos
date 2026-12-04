import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Check } from 'lucide-react';

export const ALL_BUSINESS_MODULES = [
  {
    id: 'FOOTWEAR',
    label: 'Footwear & Shoes',
    urdu: 'جوتے اور چپل',
    icon: '👟',
    badge: 'Sizes 6-11',
    color: 'from-emerald-500 to-emerald-600',
    border: 'border-emerald-500',
    text: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-500/10 dark:bg-emerald-950/40',
  },
  {
    id: 'GARMENTS',
    label: 'Garments & Boutique',
    urdu: 'کپڑے اور بوتیک',
    icon: '👗',
    badge: 'Sizes S-XXL',
    color: 'from-blue-500 to-blue-600',
    border: 'border-blue-500',
    text: 'text-blue-700 dark:text-blue-400',
    bg: 'bg-blue-500/10 dark:bg-blue-950/40',
  },
  {
    id: 'SUPERMARKET',
    label: 'Supermarket & Kiryana',
    urdu: 'سپر مارکیٹ و کریانہ',
    icon: '🛒',
    badge: 'FMCG / Loose KG',
    color: 'from-teal-500 to-emerald-600',
    border: 'border-teal-500',
    text: 'text-teal-700 dark:text-teal-400',
    bg: 'bg-teal-500/10 dark:bg-teal-950/40',
  },
  {
    id: 'PERFUME',
    label: 'Perfumery & Attar',
    urdu: 'عطر اور پرفیوم',
    icon: '🧪',
    badge: 'ML & Tolas',
    color: 'from-purple-500 to-pink-600',
    border: 'border-purple-500',
    text: 'text-purple-700 dark:text-purple-400',
    bg: 'bg-purple-500/10 dark:bg-purple-950/40',
  },
  {
    id: 'COSMETICS',
    label: 'Cosmetics & Beauty',
    urdu: 'میک اپ اور بیوٹی',
    icon: '💄',
    badge: 'Shades & Batches',
    color: 'from-pink-500 to-rose-600',
    border: 'border-pink-500',
    text: 'text-pink-700 dark:text-pink-400',
    bg: 'bg-pink-500/10 dark:bg-pink-950/40',
  },
  {
    id: 'RESTAURANT_CAFE',
    label: 'Restaurant & Cafe',
    urdu: 'ریسٹورنٹ اور کیفے',
    icon: '🍽️',
    badge: 'KOT & Tables',
    color: 'from-orange-500 to-red-600',
    border: 'border-orange-500',
    text: 'text-orange-700 dark:text-orange-400',
    bg: 'bg-orange-500/10 dark:bg-orange-950/40',
  },
  {
    id: 'PHARMACY',
    label: 'Pharmacy & Medical',
    urdu: 'فارمیسی و میڈیکل',
    icon: '💊',
    badge: 'Rx & Salts',
    color: 'from-cyan-500 to-blue-600',
    border: 'border-cyan-500',
    text: 'text-cyan-700 dark:text-cyan-400',
    bg: 'bg-cyan-500/10 dark:bg-cyan-950/40',
  },
  {
    id: 'WHOLESALE',
    label: 'Wholesale & B2B',
    urdu: 'ہول سیل و ڈسٹری بیوشن',
    icon: '📦',
    badge: 'Cartons & Bilties',
    color: 'from-amber-600 to-orange-700',
    border: 'border-amber-600',
    text: 'text-amber-800 dark:text-amber-400',
    bg: 'bg-amber-600/10 dark:bg-amber-950/40',
  },
];

const ModuleSwitcherHeader = ({ currentModule, onSelectModule }) => {
  const { businessType, switchBusinessType } = useAuth();
  const rawId = (currentModule || businessType || localStorage.getItem('naveedpos_business_type') || 'FOOTWEAR').toUpperCase();
  const activeId = rawId === 'GENERAL_STORE' ? 'SUPERMARKET' : rawId;

  const handleSelect = (modId) => {
    if (onSelectModule) {
      onSelectModule(modId);
    }
    if (switchBusinessType) {
      switchBusinessType(modId);
    }
    try {
      localStorage.setItem('naveedpos_business_type', modId);
      window.dispatchEvent(new CustomEvent('business-type-changed', { detail: modId }));
    } catch {
      // ignore
    }
  };

  const activeModObj = ALL_BUSINESS_MODULES.find((m) => m.id === activeId) || ALL_BUSINESS_MODULES[0];

  return (
    <div className="bg-white dark:bg-slate-900 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Store Business Module:
          </span>
          <span className={`text-xs font-black px-2.5 py-0.5 rounded-full ${activeModObj.bg} ${activeModObj.text} border border-current flex items-center gap-1.5`}>
            <span>{activeModObj.icon}</span>
            <span>{activeModObj.label}</span>
            <span className="text-[10px] font-sans opacity-70">({activeModObj.urdu})</span>
          </span>
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
          Switch to preview any of the 8 business workflows instantly:
        </span>
      </div>

      {/* 8 Segmented Interactive Module Switcher Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {ALL_BUSINESS_MODULES.map((mod) => {
          const isActive = activeId === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleSelect(mod.id)}
              className={`p-2 sm:p-2.5 rounded-xl border transition-all text-left flex items-center justify-between group active:scale-[0.98] ${
                isActive
                  ? `bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md ${mod.border} ring-2 ring-emerald-500/30`
                  : 'bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-1.5 min-w-0">
                <span className="text-base sm:text-lg flex-shrink-0">{mod.icon}</span>
                <div className="min-w-0">
                  <span className="text-[11px] sm:text-xs font-bold block truncate leading-tight">
                    {mod.label.split('&')[0].trim()}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-sans opacity-80 block truncate">
                    {mod.urdu}
                  </span>
                </div>
              </div>

              {isActive ? (
                <div className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center flex-shrink-0 ml-1">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <span className="text-[8px] sm:text-[9px] font-mono px-1 py-0.2 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-400 flex-shrink-0 ml-0.5 hidden xl:inline">
                  {mod.badge.split(' ')[0]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ModuleSwitcherHeader;
