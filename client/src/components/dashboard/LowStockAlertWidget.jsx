import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getSafeImageUrl, handleImageError } from '../../utils/offlineImage';
import {
  AlertTriangle,
  Package,
  PlusCircle,
  CheckCircle2,
  ArrowRight,
  TrendingDown,
  Layers,
  ArrowUpRight,
  Search,
  Filter,
  Sparkles,
  ShieldAlert,
  Boxes,
  Truck,
  Pill,
  Utensils,
  Scissors,
  Check,
} from 'lucide-react';
import { formatCurrency, CURRENCY_SYMBOL } from '../../utils/currency';
import QuickRestockModal from './QuickRestockModal';

// ============================================================================
// 8 BUSINESS MODULE ALERT METADATA & TAILORED URDU/ENGLISH TERMINOLOGY
// ============================================================================
const MODULE_ALERT_INFO = {
  FOOTWEAR: {
    id: 'FOOTWEAR',
    title: 'Broken Shoe Sizes & Critical Run Alert',
    urdu: 'جوتے اور سائز و رن کم اسٹاک الرٹ',
    badge: 'Broken Size Runs (Pakistani 6-11 • Euro 40-44)',
    unit: 'Pairs',
    unitUrdu: 'جوڑے',
    subtitle: 'Immediate supplier reordering prioritized for broken sizes (6, 7, 8, 9, 10, 11) & high-turnover shoe runs',
    icon: '👟',
    themeBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/50 text-rose-900 dark:text-rose-200',
    accentColor: 'rose',
  },
  GARMENTS: {
    id: 'GARMENTS',
    title: 'Apparel Sizes & Fabric Low Stock Watch',
    urdu: 'ملبوسات اور بوتیک کم اسٹاک وارننگ',
    badge: 'Apparel Sizes S - XXL • Stitched & Unstitched',
    unit: 'Pcs',
    unitUrdu: 'تعداد ملبوسات',
    subtitle: 'Depleted boutique suits, unstitched dresses, kurtis & core sizes running low on sales rack',
    icon: '👗',
    themeBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-200',
    accentColor: 'blue',
  },
  SUPERMARKET: {
    id: 'SUPERMARKET',
    title: 'Fast-Moving FMCG & Grocery Low Stock Watch',
    urdu: 'گروسری اور پینٹری کم اسٹاک وارننگ',
    badge: 'FMCG Reorder Limits • Loose Weight & Packaged',
    unit: 'Units',
    unitUrdu: 'پیک / آئٹم',
    subtitle: 'Fast-turnover packaged provisions, dairy, tea, staples and spices needing immediate distributor reorder',
    icon: '🛒',
    themeBg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200',
    accentColor: 'emerald',
  },
  PERFUME: {
    id: 'PERFUME',
    title: 'Attar Flacons & Fragrance Depletion Watch',
    urdu: 'عطر اور پرفیوم کم اسٹاک الرٹ',
    badge: 'Attar Concentrated Oils & French Flacons',
    unit: 'Bottles/Tolas',
    unitUrdu: 'تولہ / شیشیاں',
    subtitle: 'Low reserve pure essential attar oils, decants (3ml, 6ml, 12ml tolas) and French EDP spray flacons',
    icon: '✨',
    themeBg: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/50 text-purple-900 dark:text-purple-200',
    accentColor: 'purple',
  },
  COSMETICS: {
    id: 'COSMETICS',
    title: 'Makeup Shades & Skincare Critical Watch',
    urdu: 'کاسمیٹکس شیڈز اور بیوٹی کم اسٹاک الرٹ',
    badge: 'Foundation Shades 01-04 • Salon Units',
    unit: 'Units',
    unitUrdu: 'شیڈز / آئٹم',
    subtitle: 'Depleted foundation tones, lipsticks, serums, compact powders, and beauty studio treatment supplies',
    icon: '💄',
    themeBg: 'bg-pink-50 dark:bg-pink-950/40 border-pink-200 dark:border-pink-900/50 text-pink-900 dark:text-pink-200',
    accentColor: 'pink',
  },
  RESTAURANT_CAFE: {
    id: 'RESTAURANT_CAFE',
    title: 'Kitchen Ingredients & Raw Material Rush Watch',
    urdu: 'کچن اور ریسٹورنٹ سامان کم اسٹاک الرٹ',
    badge: 'Kitchen Rush Supplies • Portions & Batches',
    unit: 'Portions/Packs',
    unitUrdu: 'خوراک / پیکٹ',
    subtitle: 'Patties, buns, cheese blocks, sauces, dairy, and beverages nearing kitchen exhaustion before evening rush',
    icon: '🍔',
    themeBg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900/50 text-orange-900 dark:text-orange-200',
    accentColor: 'orange',
  },
  PHARMACY: {
    id: 'PHARMACY',
    title: 'Life-Saving Salts & Critical Drug Depletion Alert',
    urdu: 'ادویات و فارمولا سالٹ کم اسٹاک الرٹ',
    badge: 'Formula Salts • Regulated Batches & Expiry',
    unit: 'Strips/Boxes',
    unitUrdu: 'ڈبے / اسٹرپس',
    subtitle: 'Essential pharmaceutical salts, syrups, antibiotics & fast-dispensing medicine strips below emergency buffer',
    icon: '💊',
    themeBg: 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-900/50 text-cyan-900 dark:text-cyan-200',
    accentColor: 'cyan',
  },
  WHOLESALE: {
    id: 'WHOLESALE',
    title: 'B2B Master Carton & Bilty Depletion Watch',
    urdu: 'ہول سیل کارٹن اور بلک کم اسٹاک الرٹ',
    badge: 'Master Cartons • Pieces Multiplier • Bilties',
    unit: 'Cartons',
    unitUrdu: 'ماسٹر کارٹن',
    subtitle: 'Master carton inventory, loose packaging, and high-velocity bulk dispatch replenishment for commercial buyers',
    icon: '📦',
    themeBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/50 text-amber-900 dark:text-amber-200',
    accentColor: 'amber',
  },
};

const LowStockAlertWidget = ({
  products = [],
  businessType = 'SUPERMARKET',
  moduleConfig = null,
  onRestockSuccess,
  isLoading = false,
}) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'OUT' | 'CRITICAL' | 'VARIANTS'
  const [toastFeedback, setToastFeedback] = useState(null);

  // Normalize module key
  const normalizedModule = useMemo(() => {
    const raw = (businessType || moduleConfig?.id || 'SUPERMARKET').toUpperCase();
    if (raw === 'GENERAL_STORE' || raw === 'KIRYANA' || raw === 'SUPERMART' || raw === 'GROCERY') {
      return 'SUPERMARKET';
    }
    return MODULE_ALERT_INFO[raw] ? raw : 'SUPERMARKET';
  }, [businessType, moduleConfig]);

  const alertInfo = MODULE_ALERT_INFO[normalizedModule] || MODULE_ALERT_INFO.SUPERMARKET;

  const safeProducts = useMemo(() => {
    return Array.isArray(products) ? products.filter(Boolean) : [];
  }, [products]);

  // Broken runs / out of stock metrics
  const outOfStockCount = useMemo(() => {
    return safeProducts.filter((p) => {
      const stock = Number(p.stockQuantity ?? p.stock ?? 0);
      return stock <= 0;
    }).length;
  }, [safeProducts]);

  const lowThresholdCount = useMemo(() => {
    return safeProducts.filter((p) => {
      const stock = Number(p.stockQuantity ?? p.stock ?? 0);
      const threshold = Number(p.lowStockAlert ?? p.lowStockThreshold ?? 5);
      return stock > 0 && stock <= threshold;
    }).length;
  }, [safeProducts]);

  const variantAlertCount = useMemo(() => {
    return safeProducts.filter((p) => {
      return (
        Array.isArray(p.variants) &&
        p.variants.some((v) => Number(v.stockQuantity ?? 0) <= 3)
      );
    }).length;
  }, [safeProducts]);

  // Filtered products based on search and active tab
  const filteredProducts = useMemo(() => {
    return safeProducts.filter((item) => {
      // 1. Text search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const titleMatch = (item.title || item.name || '').toLowerCase().includes(query);
        const skuMatch = (item.sku || item.barcode || '').toLowerCase().includes(query);
        const catMatch = (item.category || '').toLowerCase().includes(query);
        const genericMatch = (item.genericName || item.formulaName || '').toLowerCase().includes(query);
        if (!titleMatch && !skuMatch && !catMatch && !genericMatch) return false;
      }

      // 2. Tab filter
      const stock = Number(item.stockQuantity ?? item.stock ?? 0);
      const threshold = Number(item.lowStockAlert ?? item.lowStockThreshold ?? 5);

      if (activeFilter === 'OUT') {
        return stock <= 0;
      }
      if (activeFilter === 'CRITICAL') {
        return stock > 0 && stock <= threshold;
      }
      if (activeFilter === 'VARIANTS') {
        return (
          Array.isArray(item.variants) &&
          item.variants.some((v) => Number(v.stockQuantity ?? 0) <= 3)
        );
      }
      return true;
    });
  }, [safeProducts, searchQuery, activeFilter]);

  const handleOpenRestock = (product) => {
    if (!product) return;
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseRestock = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
  };

  const handleSuccess = (updatedProduct, quantityAdded) => {
    if (onRestockSuccess && updatedProduct) {
      onRestockSuccess(updatedProduct, quantityAdded);
    }
    setToastFeedback(`Successfully restocked +${quantityAdded} ${alertInfo.unit} for ${updatedProduct.title || 'Product'}`);
    setTimeout(() => setToastFeedback(null), 4000);
    handleCloseRestock();
  };

  return (
    <>
      <div
        id="low-stock-alert-section"
        className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs transition-all duration-200 scroll-mt-24 space-y-4"
      >
        {/* Dynamic Toast Feedback inside widget */}
        {toastFeedback && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold animate-fadeIn">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span>{toastFeedback}</span>
            </span>
            <button
              type="button"
              onClick={() => setToastFeedback(null)}
              className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section Header with Module Badge & Counter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl font-black shadow-xs ${
                safeProducts.length > 0
                  ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                  : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
              }`}
            >
              {safeProducts.length > 0 ? (
                <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 animate-pulse" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  <span>{alertInfo.icon}</span>
                  <span>{alertInfo.title}</span>
                </span>

                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 font-sans">
                  ({alertInfo.urdu})
                </span>

                {safeProducts.length > 0 && (
                  <span className="px-2.5 py-0.5 text-xs font-black rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                    {safeProducts.length} {safeProducts.length === 1 ? 'Item' : 'Items'}
                  </span>
                )}

                {outOfStockCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-black rounded-full bg-rose-600 text-white animate-pulse">
                    {outOfStockCount} Out of Stock
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {alertInfo.badge}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {alertInfo.subtitle}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center flex-shrink-0">
            <Link
              to="/products"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition flex items-center space-x-1.5 active:scale-95"
            >
              <span>Full Inventory Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Action Controls & Filters Bar */}
        {safeProducts.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveFilter('ALL')}
                className={`px-3 py-1 rounded-xl font-bold transition active:scale-95 ${
                  activeFilter === 'ALL'
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                All Critical ({safeProducts.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('OUT')}
                className={`px-3 py-1 rounded-xl font-bold transition active:scale-95 ${
                  activeFilter === 'OUT'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Out of Stock ({outOfStockCount})
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('CRITICAL')}
                className={`px-3 py-1 rounded-xl font-bold transition active:scale-95 ${
                  activeFilter === 'CRITICAL'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                Low Threshold ({lowThresholdCount})
              </button>

              {variantAlertCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('VARIANTS')}
                  className={`px-3 py-1 rounded-xl font-bold transition active:scale-95 ${
                    activeFilter === 'VARIANTS'
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  Broken Variants ({variantAlertCount})
                </button>
              )}
            </div>

            {/* Quick Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={`Search ${alertInfo.unit.toLowerCase()} or SKU...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Content: Healthy State vs Table */}
        {safeProducts.length === 0 ? (
          <div className="py-8 px-4 text-center flex flex-col items-center justify-center bg-slate-50/50 dark:bg-slate-800/20 rounded-xl border border-slate-100 dark:border-slate-800">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2 shadow-xs">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Healthy {alertInfo.title}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mt-1">
              All active {normalizedModule.toLowerCase()} items are currently stocked above their minimum reorder limits. No items require immediate supplier purchase.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 transition"
              >
                <span>Browse Full Catalog &amp; Limits</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            No items match your filter/search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-200/70 dark:border-slate-800">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Article / Item</th>
                  <th className="py-2.5 px-3 font-semibold">
                    {normalizedModule === 'FOOTWEAR'
                      ? 'Broken Size Matrix'
                      : normalizedModule === 'GARMENTS'
                      ? 'Sizes & Fabric'
                      : normalizedModule === 'PHARMACY'
                      ? 'Batch & Formula'
                      : normalizedModule === 'WHOLESALE'
                      ? 'Master Carton / Bilty'
                      : normalizedModule === 'PERFUME'
                      ? 'Flacon / Tola Volume'
                      : normalizedModule === 'COSMETICS'
                      ? 'Shades & Expiry'
                      : 'Category & Unit'}
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">Status &amp; Stock</th>
                  <th className="py-2.5 px-3 font-semibold text-center">Reorder Buffer</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Selling Price</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Quick Replenish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {filteredProducts.map((item) => {
                  if (!item) return null;
                  const stock = Number(item?.stockQuantity ?? item?.stock ?? 0);
                  const threshold = Number(
                    item?.lowStockAlert ?? item?.lowStockThreshold ?? 5
                  );
                  const cost = Number(item?.costPrice ?? 0);
                  const price = Number(item?.sellingPrice ?? item?.price ?? 0);
                  const isOutOfStock = stock <= 0;
                  const itemVariants = Array.isArray(item?.variants) ? item.variants : [];

                  return (
                    <tr
                      key={item._id || item.sku || Math.random()}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
                    >
                      {/* Product Thumbnail & Identification */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-3 max-w-[280px]">
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex-shrink-0 flex items-center justify-center">
                            {item.image || item.imageUrl ? (
                              <img
                                src={getSafeImageUrl(item.image || item.imageUrl, item.category, item.title || item.name)}
                                alt={item.title || item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => handleImageError(e, item.category, item.title || item.name)}
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div className="truncate">
                            <div className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                              {item.title || item.name}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5 truncate">
                              <span>SKU: {item.sku || 'N/A'}</span>
                              {item.category && <span>• {item.category}</span>}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Domain-Specific Breakdown (Variants / Broken Runs / Formula) */}
                      <td className="py-3 px-3">
                        {itemVariants.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-[260px]">
                            {itemVariants.slice(0, 5).map((v, vIdx) => {
                              const vStock = Number(v.stockQuantity ?? 0);
                              const vIsOut = vStock <= 0;
                              const vIsLow = vStock > 0 && vStock <= 3;

                              return (
                                <span
                                  key={vIdx}
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                    vIsOut
                                      ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                                      : vIsLow
                                      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                                  }`}
                                  title={`${v.size || ''} ${v.color || ''}: ${vStock} remaining`}
                                >
                                  <span>{v.size || v.color || `Var ${vIdx + 1}`}</span>
                                  <span className="font-mono">({vStock})</span>
                                </span>
                              );
                            })}
                            {itemVariants.length > 5 && (
                              <span className="text-[9px] text-slate-400 font-bold self-center">
                                +{itemVariants.length - 5} more
                              </span>
                            )}
                          </div>
                        ) : normalizedModule === 'PHARMACY' && (item.genericName || item.formulaName) ? (
                          <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            <span className="font-bold text-cyan-700 dark:text-cyan-400">
                              Salt: {item.genericName || item.formulaName}
                            </span>
                            {item.batchNumber && (
                              <span className="block text-[10px] text-slate-400 font-mono">
                                Batch: {item.batchNumber}
                              </span>
                            )}
                          </div>
                        ) : normalizedModule === 'WHOLESALE' && item.piecesPerCarton ? (
                          <div className="text-[11px] text-amber-700 dark:text-amber-400 font-bold">
                            <span>{item.piecesPerCarton} Pieces/Carton</span>
                            <span className="block text-[10px] text-slate-400 font-mono">
                              Wholesale: {formatCurrency(item.wholesalePrice || item.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-block px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-[10px] font-bold text-slate-600 dark:text-slate-300">
                            {item.unitType || alertInfo.unit}
                          </span>
                        )}
                      </td>

                      {/* Current Stock Status */}
                      <td className="py-3 px-3 text-center">
                        {isOutOfStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" />
                            Out of Stock (0)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-100 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                            <TrendingDown className="w-3 h-3 text-amber-600" />
                            <span>
                              {stock} {alertInfo.unit} left
                            </span>
                          </span>
                        )}
                      </td>

                      {/* Reorder Limit */}
                      <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-400 font-bold">
                        <span className="text-[11px]">
                          Min: {threshold} {alertInfo.unit}
                        </span>
                      </td>

                      {/* Price / Cost */}
                      <td className="py-3 px-3 text-right">
                        <div className="text-xs font-black text-slate-900 dark:text-white">
                          {formatCurrency(price)}
                        </div>
                        {cost > 0 && (
                          <div className="text-[10px] text-slate-400">
                            Cost: {formatCurrency(cost)}
                          </div>
                        )}
                      </td>

                      {/* Restock Action Button */}
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenRestock(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs transition"
                          title={`Replenish stock for ${item.title}`}
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          <span>Restock</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Restock Modal */}
      <QuickRestockModal
        isOpen={isModalOpen}
        onClose={handleCloseRestock}
        product={selectedProduct}
        onRestockSuccess={handleSuccess}
      />
    </>
  );
};

export default LowStockAlertWidget;
