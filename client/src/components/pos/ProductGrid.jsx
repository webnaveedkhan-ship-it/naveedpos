import React, { useState, useMemo } from 'react';
import {
  Search,
  Barcode,
  Camera,
  Package,
  PlusCircle,
  Calculator,
  ShoppingCart,
  CheckCircle,
  Sparkles,
  Layers,
  RotateCcw,
  AlertTriangle,
  X,
  Pill,
} from 'lucide-react';
import Modal from '../common/Modal';
import BarcodeCameraModal from '../common/BarcodeCameraModal';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/currency';
import { playScanBeep, playErrorBeep, parseBarcodePayload, isProductExpired } from '../../utils/barcodeScanner';
import { getSafeImageUrl, handleImageError, OFFLINE_FALLBACK_IMAGE } from '../../utils/offlineImage';

const DEFAULT_FALLBACK_IMAGE = OFFLINE_FALLBACK_IMAGE;

// Lightweight cash register beep synthesizer using Web Audio API
const playBeep = () => {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // 880 Hz crisp beep
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch {
    // Ignore audio autoplay restrictions
  }
};

const ProductGrid = ({
  products = [],
  categories = ['All'],
  activeCategory = 'All',
  onSelectCategory,
  loading = false,
  onOpenQuickAdd,
  onOpenSalesReturn,
  onOpenCashDrawer,
  onOpenMobileCart,
  onSeedDummyProducts,
  onScanBarcode,
  businessType: propBusinessType,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const { addToCart, cartItems, totalItemCount, grandTotal, priceTier, togglePriceTier } = useCart();
  const { user, businessType: authBusinessType } = useAuth() || {};
  const activeBusinessType = (
    propBusinessType ||
    user?.businessType ||
    user?.tenant?.businessType ||
    authBusinessType ||
    localStorage.getItem('naveedpos_business_type') ||
    'GENERAL_STORE'
  ).toUpperCase();

  const isWholesale = activeBusinessType === 'WHOLESALE';
  const isPharmacy = activeBusinessType === 'PHARMACY';
  const isPerfume = activeBusinessType === 'PERFUME';
  const isFootwear = activeBusinessType === 'FOOTWEAR';
  const isGarments = activeBusinessType === 'GARMENTS';
  const isRestaurant =
    activeBusinessType === 'RESTAURANT_CAFE' || activeBusinessType === 'RESTAURANT';

  const [addedEffectId, setAddedEffectId] = useState(null);
  const [selectedProductForVariants, setSelectedProductForVariants] = useState(null);
  const [selectedVariantColorFilter, setSelectedVariantColorFilter] = useState('ALL');
  const [selectedServing, setSelectedServing] = useState(null);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [kitchenNote, setKitchenNote] = useState('');

  // Wholesale & Distribution Specialized State
  const [wholesaleDispenseProduct, setWholesaleDispenseProduct] = useState(null);
  const [wholesaleUnitMode, setWholesaleUnitMode] = useState('Carton'); // 'Carton' | 'Piece'
  const [wholesaleQty, setWholesaleQty] = useState(1);

  // Pharmacy & Medical Store Specialized State
  const [substituteModalProduct, setSubstituteModalProduct] = useState(null);
  const [pharmacyDispenseProduct, setPharmacyDispenseProduct] = useState(null);
  const [pharmacyUnitMode, setPharmacyUnitMode] = useState('Strip'); // 'Box' | 'Strip' | 'Loose'
  const [pharmacyQty, setPharmacyQty] = useState(1);
  const [expiryAlertToast, setExpiryAlertToast] = useState(null);

  const safeProducts = Array.isArray(products) ? products : [];
  const safeCategories = Array.isArray(categories) ? categories : ['All'];

  // Filter products by category, title, barcode, and Generic/Salt Formula
  const filteredProducts = useMemo(() => {
    return safeProducts.filter((product) => {
      if (!product) return false;
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const prodTitle = product.name || product.title || '';
      const prodBarcode = product.barcode || product.sku || '';
      const prodGeneric = product.genericName || product.formulaName || '';
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        prodTitle.toLowerCase().includes(q) ||
        prodBarcode.toLowerCase().includes(q) ||
        prodGeneric.toLowerCase().includes(q) ||
        (Array.isArray(product.variants) &&
          product.variants.some(
            (v) =>
              (v.size || '').toLowerCase().includes(q) ||
              (v.color || '').toLowerCase().includes(q) ||
              (v.sku || '').toLowerCase().includes(q)
          ));
      return matchesCategory && matchesSearch;
    });
  }, [safeProducts, activeCategory, searchTerm]);

  // Handle 1-tap add to cart with feedback (or open variant/pack selector if options exist)
  const handleItemTap = (product) => {
    // 1. Strict Expired Stock Checkout Block
    const expiryDate = product.expiryDate ? new Date(product.expiryDate) : null;
    const isExpired = expiryDate && !isNaN(expiryDate.getTime()) && expiryDate.getTime() < Date.now();
    if (isExpired) {
      setExpiryAlertToast(
        `Cannot sell expired batch of "${product.title || product.name}" (Batch #${product.batchNumber || 'N/A'}, Expired: ${expiryDate.toLocaleDateString()}). System strictly blocks dispensing expired medicines.`
      );
      setTimeout(() => setExpiryAlertToast(null), 5000);
      return;
    }

    if (product.isAvailable === false) return;

    // 2. Pharmacy Pack Breakdown Selector (Box / Strip / Loose Tablet)
    const isPharmacyPack =
      (isPharmacy || product.businessType === 'PHARMACY') &&
      (Number(product.stripsPerBox) > 1 || Number(product.stripPrice) > 0 || Number(product.loosePrice) > 0);
    if (isPharmacyPack) {
      setPharmacyDispenseProduct(product);
      setPharmacyUnitMode(Number(product.stripsPerBox) > 1 ? 'Strip' : 'Box');
      setPharmacyQty(1);
      return;
    }

    // 3. Wholesale Pack & Dual Rate Selector (Carton / Piece - Strictly WHOLESALE only)
    const isWholesalePack =
      isWholesale &&
      (product.businessType === 'WHOLESALE' || Number(product.piecesPerCarton) > 1 || Number(product.wholesalePrice) > 0) &&
      !product.variants?.length;
    if (isWholesalePack) {
      setWholesaleDispenseProduct(product);
      setWholesaleUnitMode('Carton');
      setWholesaleQty(1);
      return;
    }

    const hasVariants = product.variants && Array.isArray(product.variants) && product.variants.length > 0;
    const hasServings = product.servingOptions && Array.isArray(product.servingOptions) && product.servingOptions.length > 0;
    const hasAddons = product.addons && Array.isArray(product.addons) && product.addons.length > 0;

    if (hasVariants || hasServings || hasAddons) {
      setSelectedProductForVariants(product);
      setSelectedVariantColorFilter('ALL');
      setSelectedServing(product.servingOptions?.[0] || null);
      setSelectedAddons([]);
      setKitchenNote('');
      return;
    }
    if (product.stockQuantity <= 0) return;
    addToCart(product, 1);
    playBeep();
    setAddedEffectId(product._id);
    setTimeout(() => setAddedEffectId(null), 300);
  };

  const handleSelectVariant = (product, variant) => {
    const stock = variant.stockQuantity !== undefined ? Number(variant.stockQuantity) : Number(product.stockQuantity);
    if (stock <= 0) return;
    addToCart(product, 1, 'unit', variant);
    playBeep();
    setAddedEffectId(product._id);
    setTimeout(() => setAddedEffectId(null), 300);
    setSelectedProductForVariants(null);
  };

  const handleAddRestaurantItem = () => {
    if (!selectedProductForVariants) return;
    const prod = selectedProductForVariants;
    const servingPrice = selectedServing ? Number(selectedServing.price) : Number(prod.price);
    const extraDetails = {
      servingOption: selectedServing?.name || '',
      servingOptionPrice: servingPrice,
      addons: selectedAddons,
      kitchenNote: kitchenNote.trim(),
    };
    addToCart(prod, 1, 'unit', null, extraDetails);
    playBeep();
    setAddedEffectId(prod._id);
    setTimeout(() => setAddedEffectId(null), 300);
    setSelectedProductForVariants(null);
  };

  const handleAddPharmacyDispense = () => {
    if (!pharmacyDispenseProduct) return;
    const prod = pharmacyDispenseProduct;
    const stripsPerBox = Number(prod.stripsPerBox) || 1;
    const tabletsPerStrip = Number(prod.tabletsPerStrip) || 1;
    const baseBoxPrice = Number(prod.price || prod.salePrice || 0);

    let unitMultiplier = 1;
    let customUnitPrice = baseBoxPrice;

    if (pharmacyUnitMode === 'Strip') {
      unitMultiplier = 1 / stripsPerBox;
      customUnitPrice = Number(prod.stripPrice) > 0 ? Number(prod.stripPrice) : Math.round(baseBoxPrice / stripsPerBox);
    } else if (pharmacyUnitMode === 'Loose') {
      const totalLoose = stripsPerBox * tabletsPerStrip;
      unitMultiplier = 1 / totalLoose;
      customUnitPrice = Number(prod.loosePrice) > 0 ? Number(prod.loosePrice) : Math.round((baseBoxPrice / totalLoose) * 100) / 100;
    } else {
      unitMultiplier = 1;
      customUnitPrice = Number(prod.boxPrice) > 0 ? Number(prod.boxPrice) : baseBoxPrice;
    }

    const extraDetails = {
      soldUnitType: pharmacyUnitMode,
      unitMultiplier,
      customUnitPrice,
      stripsPerBox,
      tabletsPerStrip,
      maxDiscountPercent: Number(prod.maxDiscountPercent) || 0,
    };

    addToCart(prod, pharmacyQty, 'unit', null, extraDetails);
    playBeep();
    setAddedEffectId(prod._id);
    setTimeout(() => setAddedEffectId(null), 300);
    setPharmacyDispenseProduct(null);
    setPharmacyQty(1);
  };

  const handleAddWholesaleDispense = (productOverride = null, modeOverride = null, qtyOverride = null) => {
    const prod = productOverride || wholesaleDispenseProduct;
    if (!prod) return;
    const mode = modeOverride || wholesaleUnitMode;
    const qty = Number(qtyOverride !== null ? qtyOverride : wholesaleQty) || 1;
    const piecesPerCarton = Number(prod.piecesPerCarton || prod.cartonSize || 1);
    const basePiecePrice = Number(prod.price || prod.salePrice || 0);

    let unitMultiplier = 1;
    let customUnitPrice = basePiecePrice;

    if (mode === 'Carton') {
      unitMultiplier = piecesPerCarton;
      if (priceTier === 'RETAIL') {
        if (Number(prod.retailCartonPrice) > 0) {
          customUnitPrice = Number(prod.retailCartonPrice);
        } else if (Number(prod.retailPrice) > 0) {
          customUnitPrice = Number(prod.retailPrice) * piecesPerCarton;
        } else {
          customUnitPrice = Number(prod.wholesalePrice || (basePiecePrice * piecesPerCarton));
        }
      } else {
        customUnitPrice = Number(prod.wholesalePrice || (basePiecePrice * piecesPerCarton));
      }
    } else {
      unitMultiplier = 1;
      if (priceTier === 'RETAIL' && Number(prod.retailPrice) > 0) {
        customUnitPrice = Number(prod.retailPrice);
      } else if (Number(prod.wholesalePiecePrice) > 0) {
        customUnitPrice = Number(prod.wholesalePiecePrice);
      } else if (Number(prod.wholesalePrice) > 0 && piecesPerCarton > 0) {
        customUnitPrice = Math.round((Number(prod.wholesalePrice) / piecesPerCarton) * 100) / 100;
      } else {
        customUnitPrice = basePiecePrice;
      }
    }

    const extraDetails = {
      soldUnitType: mode,
      unitMultiplier,
      customUnitPrice,
      piecesPerCarton,
      pricingTier: priceTier || 'WHOLESALE',
      wholesalePrice: Number(prod.wholesalePrice || 0),
      retailPrice: Number(prod.retailPrice || 0),
      wholesalePiecePrice: Number(prod.wholesalePiecePrice || 0),
      retailCartonPrice: Number(prod.retailCartonPrice || 0),
    };

    addToCart(prod, qty, mode === 'Carton' ? 'carton' : 'unit', null, extraDetails);
    playBeep();
    setAddedEffectId(prod._id);
    setTimeout(() => setAddedEffectId(null), 300);
    setWholesaleDispenseProduct(null);
    setWholesaleQty(1);
  };

  // Handle camera scanner result
  const handleCameraScanned = async (scannedCode, parsed) => {
    if (onScanBarcode) {
      const res = await onScanBarcode(scannedCode, parsed);
      if (res && res.found === false) {
        setIsCameraScannerOpen(false);
      }
      return res;
    } else {
      const code = (scannedCode || '').trim().toUpperCase();
      const match = safeProducts.find((p) => {
        const pBarcode = (p.barcode || '').trim().toUpperCase();
        const pSku = (p.sku || '').trim().toUpperCase();
        const pTitle = (p.title || p.name || '').trim().toUpperCase();
        return (
          pBarcode === code ||
          pSku === code ||
          pTitle === code ||
          (code.length >= 3 && pTitle.includes(code))
        );
      });

      if (match) {
        if (isProductExpired(match)) {
          playErrorBeep();
          setExpiryAlertToast(`⚠️ Cannot Sell Expired Product: "${match.title}" (Expired on ${match.expiryDate})`);
          return { found: true, expired: true, product: match };
        }
        playScanBeep();
        handleItemTap(match);
        return { found: true, product: match };
      } else {
        playErrorBeep();
        setIsCameraScannerOpen(false);
        if (onOpenQuickAdd) {
          onOpenQuickAdd(scannedCode, parsed);
        }
        return { found: false, code };
      }
    }
  };

  // Handle barcode scanner Enter or fast SKU match
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && searchTerm.trim() !== '') {
      e.preventDefault();
      const code = searchTerm.trim();
      setSearchTerm('');

      if (onScanBarcode) {
        onScanBarcode(code, parseBarcodePayload(code));
        return;
      }

      const trimmed = code.toUpperCase();
      const exactSkuMatch = safeProducts.find(
        (p) => p && ((p.barcode || p.sku || '').toUpperCase() === trimmed)
      );

      if (exactSkuMatch) {
        if (isProductExpired(exactSkuMatch)) {
          playErrorBeep();
          setExpiryAlertToast(`⚠️ Cannot Sell Expired Product: "${exactSkuMatch.title}" (Expired on ${exactSkuMatch.expiryDate})`);
          return;
        }
        const matchStock = Number(exactSkuMatch.stock !== undefined ? exactSkuMatch.stock : exactSkuMatch.stockQuantity || 0);
        if (matchStock > 0) {
          playScanBeep();
          handleItemTap(exactSkuMatch);
        }
        return;
      }

      // Check variant barcode / SKU
      for (const prod of safeProducts) {
        if (prod.variants && Array.isArray(prod.variants)) {
          const matchedVariant = prod.variants.find((v) => (v.sku || '').toUpperCase() === trimmed);
          if (matchedVariant) {
            playScanBeep();
            handleSelectVariant(prod, matchedVariant);
            return;
          }
        }
      }

      if (filteredProducts.length === 1) {
        if (filteredProducts[0].stockQuantity > 0) {
          playScanBeep();
          handleItemTap(filteredProducts[0]);
        }
        return;
      }

      // If code was not found in catalog, open Quick Add Product prefilled with this code
      playErrorBeep();
      if (onOpenQuickAdd) {
        onOpenQuickAdd(code, parseBarcodePayload(code));
      }
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-950 p-3 sm:p-4 pb-28 lg:pb-4">
      {/* Top Sticky Bar: Search + Scan Trigger + Mobile Cart Counter Pill */}
      <div className="sticky top-0 z-20 bg-slate-950 pb-2.5 space-y-2.5">
        {/* Strict Expired Batch Warning Toast */}
        {expiryAlertToast && (
          <div className="p-3 bg-rose-950/90 border border-rose-500 rounded-2xl flex items-center justify-between text-xs sm:text-sm text-rose-200 shadow-xl animate-fadeIn">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <span className="font-bold">{expiryAlertToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setExpiryAlertToast(null)}
              className="p-1 rounded-lg hover:bg-rose-900/60 text-rose-300 ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Search Box */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by title, SKU, or scan barcode..."
              className="w-full pl-10 pr-24 py-2.5 bg-slate-900 border border-slate-800 rounded-2xl text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition text-white placeholder-slate-400 min-tap"
            />
            <button
              type="button"
              onClick={() => setIsCameraScannerOpen(true)}
              className="absolute inset-y-1.5 right-1.5 px-3 bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-400 border border-emerald-500/30 rounded-xl flex items-center space-x-1 text-xs font-black transition active:scale-95 shadow-xs"
              title="Open Device Camera Barcode & QR Scanner (کیمرہ اسکینر کھولیں)"
            >
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              <span>Scan</span>
            </button>
          </div>

          {/* Live Camera Scanner Toolbar Trigger */}
          <button
            type="button"
            onClick={() => setIsCameraScannerOpen(true)}
            className="px-3 sm:px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 rounded-2xl font-bold text-xs sm:text-sm flex items-center space-x-1.5 active:scale-95 transition-all shadow-xs flex-shrink-0 min-tap"
            title="Scan Barcode / QR with Live Camera (کیمرہ اسکینر)"
          >
            <Camera className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline font-bold">Camera</span>
          </button>

          {/* Prominent Quick Add Product Button */}
          {onOpenQuickAdd && (
            <button
              type="button"
              onClick={() => onOpenQuickAdd && onOpenQuickAdd()}
              className="px-3 sm:px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs sm:text-sm rounded-2xl flex items-center space-x-1.5 active:scale-95 transition-all shadow-md shadow-emerald-600/30 flex-shrink-0 min-tap"
              title="Quick Add Product to POS (نئی پروڈکٹ شامل کریں)"
            >
              <PlusCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              <span className="whitespace-nowrap font-black">+ Add Product</span>
            </button>
          )}

          {/* Universal Sales Return Trigger */}
          {onOpenSalesReturn && (
            <button
              type="button"
              onClick={() => onOpenSalesReturn && onOpenSalesReturn()}
              className="px-3 sm:px-3.5 py-2.5 bg-slate-900 hover:bg-slate-850 text-amber-400 hover:text-amber-300 border border-amber-500/30 rounded-2xl font-bold text-xs sm:text-sm flex items-center space-x-1.5 active:scale-95 transition-all shadow-xs flex-shrink-0 min-tap"
              title="Universal Sales Return & Inventory Restock (واپسی مال)"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">Return</span>
            </button>
          )}

          {/* Price Tier Toggle (Wholesale Party Rate vs Retail Rate) - STRICTLY WHOLESALE ONLY */}
          {isWholesale && (
            <button
              type="button"
              onClick={() => togglePriceTier && togglePriceTier()}
              className={`px-3 py-2 rounded-2xl font-bold text-xs flex items-center space-x-1.5 transition active:scale-95 border flex-shrink-0 min-tap ${
                priceTier === 'WHOLESALE'
                  ? 'bg-amber-950/80 text-amber-300 border-amber-600/80 shadow-md ring-1 ring-amber-500/50'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-600/80 shadow-md ring-1 ring-emerald-500/50'
              }`}
              title="Toggle between Wholesale Party Rates and Counter Retail Rates"
            >
              <span>{priceTier === 'WHOLESALE' ? '📦' : '🏷️'}</span>
              <span className="font-black whitespace-nowrap">
                {priceTier === 'WHOLESALE' ? 'Wholesale Rate' : 'Retail Rate'}
              </span>
            </button>
          )}

          {/* Mobile Cart Counter Trigger Pill (Visible on mobile < lg) */}
          <button
            type="button"
            onClick={() => onOpenMobileCart && onOpenMobileCart()}
            className="lg:hidden px-3 py-2 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 rounded-2xl flex items-center space-x-1.5 min-tap active:scale-95 transition shadow-xs flex-shrink-0"
          >
            <ShoppingCart className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-black">
              {totalItemCount} • Rs. {Math.round(grandTotal).toLocaleString('en-PK')}
            </span>
          </button>
        </div>

        {/* Quick Add Product & Cash Drawer Bar */}
        <div className="flex items-center justify-between gap-2">
          {/* Category Filter Pills (Horizontal swipe) */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none flex-1">
            {safeCategories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => onSelectCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all min-tap flex items-center ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 font-black shadow-sm'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-1.5 flex-shrink-0">
            {onSeedDummyProducts && (
              <button
                type="button"
                onClick={() => onSeedDummyProducts && onSeedDummyProducts()}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-amber-400 border border-amber-900/60 rounded-xl text-xs font-bold transition flex items-center space-x-1"
                title="Load Authentic Pakistani Demo Products for This Industry"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">⚡ Demo Items</span>
              </button>
            )}

            {onOpenCashDrawer && (
              <button
                type="button"
                onClick={() => onOpenCashDrawer && onOpenCashDrawer()}
                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-850 text-amber-400 border border-amber-900/60 rounded-xl text-xs font-bold transition flex items-center space-x-1"
                title="Audit Cash Drawer"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hisaab</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2-Column Mobile Touch Grid (2-cols on mobile, 3-4 cols on desktop) */}
      <div className="flex-1 overflow-y-auto pr-0.5">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400">
            <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="text-sm font-medium">Loading catalog items...</p>
          </div>
        ) : safeProducts.length === 0 ? (
          <div className="h-80 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-800 rounded-3xl p-8 max-w-lg mx-auto my-8 text-center bg-slate-900/40 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 text-emerald-400 shadow-sm">
              <Package className="w-8 h-8 stroke-1" />
            </div>
            <h3 className="text-lg font-black text-white">Your Store Catalog is Empty</h3>
            <p className="text-xs text-slate-400 mt-1 mb-5 max-w-xs leading-relaxed">
              No products found in this store yet. Add your first item to start billing, or load demo items.
            </p>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              {onSeedDummyProducts && (
                <button
                  type="button"
                  onClick={() => onSeedDummyProducts && onSeedDummyProducts()}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 active:scale-95 transition flex items-center space-x-2"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>⚡ Load Demo Products</span>
                </button>
              )}
              {onOpenQuickAdd && (
                <button
                  type="button"
                  onClick={() => onOpenQuickAdd && onOpenQuickAdd()}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/20 active:scale-95 transition flex items-center space-x-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>+ Add First Product</span>
                </button>
              )}
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-800 rounded-2xl p-6 text-center animate-fadeIn">
            <Package className="w-12 h-12 stroke-1 mb-2 text-slate-600" />
            <p className="text-base font-semibold text-slate-300">No matching products found</p>
            <p className="text-xs text-slate-500 mt-1">Try adjusting search or category filter</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                if (onSelectCategory) onSelectCategory('All');
              }}
              className="mt-3 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-3.5">
            {filteredProducts.map((product) => {
              if (!product) return null;
              const cartItem = cartItems.find((i) => i.product === product._id);
              const inCartQty = cartItem ? cartItem.quantity : 0;
              const stockQty = Number(product?.stock ?? product?.stockQuantity ?? 0);
              const isOutOfStock = stockQty <= 0 || product?.isAvailable === false;
              const lowAlert = Number(product?.minStockAlert ?? product?.lowStockAlert ?? product?.lowStockThreshold ?? 5);
              const isLowStock = !isOutOfStock && stockQty <= lowAlert;
              const remainingStock = stockQty - inCartQty;
              const imgSrc = product.image || product.imageUrl || DEFAULT_FALLBACK_IMAGE;
              const isJustAdded = addedEffectId === product._id;
              const price = Number(product?.salePrice ?? product?.price ?? product?.sellingPrice ?? 0);
              const prodTitle = product.name || product.title || 'Item';
              const prodSku = product.barcode || product.sku || '';

              const expiryDate = product.expiryDate ? new Date(product.expiryDate) : null;
              const isExpired = expiryDate && expiryDate.getTime() < Date.now();
              const isNearExpiry = expiryDate && !isExpired && (expiryDate.getTime() - Date.now()) <= (30 * 24 * 60 * 60 * 1000);

              return (
                <div
                  key={product._id}
                  onClick={() => handleItemTap(product)}
                  className={`group relative flex flex-col justify-between bg-slate-900 border rounded-2xl overflow-hidden transition-all text-left select-none active:scale-[0.97] min-tap ${
                    isJustAdded ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-slate-950' : ''
                  } ${
                    isExpired
                      ? 'border-rose-600/90 bg-rose-950/25 shadow-lg shadow-rose-950/40 cursor-not-allowed ring-1 ring-rose-500/50'
                      : isOutOfStock
                      ? 'opacity-50 cursor-not-allowed border-slate-800'
                      : remainingStock <= 0
                      ? 'border-amber-500/50 bg-amber-950/20 cursor-not-allowed'
                      : 'border-slate-800 hover:border-emerald-500/80 cursor-pointer shadow-md'
                  }`}
                >
                  {/* Product Thumbnail with Category & In-Cart Badges */}
                  <div className="relative w-full h-24 sm:h-28 bg-slate-800 overflow-hidden">
                    <img
                      src={getSafeImageUrl(imgSrc, product.category, product.title)}
                      alt={product.title}
                      loading="lazy"
                      onError={(e) => handleImageError(e, product.category, product.title)}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                        isOutOfStock || isExpired ? 'grayscale' : ''
                      }`}
                    />

                    {/* Distinct Size / Variant / Expiry pill if present */}
                    {isExpired ? (
                      <div className="absolute top-2 left-2 z-10">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-rose-600 text-white border border-rose-400 backdrop-blur-sm animate-pulse flex items-center space-x-1 shadow-md">
                          <span>🚫 Expired</span>
                        </span>
                      </div>
                    ) : isNearExpiry ? (
                      <div className="absolute top-2 left-2 z-10">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 border border-amber-300 backdrop-blur-sm shadow-md">
                          ⚠️ Near Expiry
                        </span>
                      </div>
                    ) : product.variants && Array.isArray(product.variants) && product.variants.length > 0 ? (
                      <div className="absolute top-2 left-2">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-950/90 text-indigo-300 border border-indigo-700/80 backdrop-blur-sm flex items-center space-x-1">
                          <Layers className="w-2.5 h-2.5 mr-0.5" />
                          <span>{product.variants.length} Variants</span>
                        </span>
                      </div>
                    ) : (product.size || product.variant || product.unitType || product.packType) ? (
                      <div className="absolute top-2 left-2">
                        <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-950/85 text-emerald-300 border border-slate-700/80 backdrop-blur-sm">
                          {product.size ? `Size: ${product.size}` : product.packType || product.unitType || 'Pcs'}
                        </span>
                      </div>
                    ) : null}

                    {/* In-cart count badge */}
                    {inCartQty > 0 && (
                      <div className="absolute top-2 right-2">
                        <span className="inline-flex items-center text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 shadow-md">
                          <CheckCircle className="w-3 h-3 mr-0.5" />
                          {inCartQty} in cart
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Content Body */}
                  <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-[10px] font-mono text-slate-400 mb-0.5 truncate">
                        {prodSku}
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-white line-clamp-2 leading-snug mb-1">
                        {prodTitle}
                      </h4>
                      {/* Pharmacy Formula & Strength & Substitute Trigger (Strictly PHARMACY) */}
                      {product.businessType === 'PHARMACY' && (product.genericName || product.formulaName || product.strength) && (
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            onClick={(e) => {
                              if (product.genericName || product.formulaName) {
                                e.stopPropagation();
                                setSubstituteModalProduct(product);
                              }
                            }}
                            className="text-[10px] font-semibold text-teal-400 hover:text-teal-300 truncate cursor-pointer hover:underline"
                            title="Salt Formula"
                          >
                            💊 {[product.genericName || product.formulaName, product.strength].filter(Boolean).join(' • ')}
                          </span>
                          {(product.genericName || product.formulaName) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSubstituteModalProduct(product);
                              }}
                              className="px-1.5 py-0.5 rounded bg-teal-950/90 hover:bg-teal-900 text-[9px] font-bold text-teal-300 border border-teal-700/60 transition flex-shrink-0"
                              title="View alternative brand substitutes for this salt formula"
                            >
                              Substitutes
                            </button>
                          )}
                        </div>
                      )}
                      {/* Batch & Expiry Tag */}
                      {(product.batchNumber || expiryDate) && (
                        <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400 mb-1 flex-wrap">
                          {product.batchNumber && <span>B#: {product.batchNumber}</span>}
                          {product.batchNumber && expiryDate && <span>•</span>}
                          {expiryDate && (
                            <span className={isExpired ? 'text-rose-400 font-bold' : isNearExpiry ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                              Exp: {expiryDate.toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' })}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                      {/* Wholesale Carton & Piece Rates (Strictly WHOLESALE business only) */}
                      {isWholesale && (product.businessType === 'WHOLESALE' || Number(product.piecesPerCarton) > 1 || Number(product.wholesalePrice) > 0) && (
                        <div className="flex flex-col gap-1 my-1 p-1.5 rounded-lg bg-amber-950/40 border border-amber-800/40 text-[10px]">
                          <div className="flex items-center justify-between text-amber-300 font-bold">
                            <span>📦 Carton ({product.piecesPerCarton || 1}s):</span>
                            <span>{formatCurrency(product.wholesalePrice || (price * (product.piecesPerCarton || 1)))}</span>
                          </div>
                          <div className="flex items-center justify-between text-slate-300">
                            <span>🏷️ Pc Wholesale:</span>
                            <span className="font-semibold">{formatCurrency(product.wholesalePiecePrice || Math.round(Number(product.wholesalePrice || price) / (product.piecesPerCarton || 1)))}</span>
                          </div>
                          {Number(product.retailPrice) > 0 && (
                            <div className="flex items-center justify-between text-emerald-400 font-bold">
                              <span>🛒 Counter MRP:</span>
                              <span>{formatCurrency(product.retailPrice)}</span>
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-1 pt-1 mt-0.5 border-t border-amber-900/50">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddWholesaleDispense(product, 'Carton', 1);
                              }}
                              className="px-1.5 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-black rounded text-[9px] flex items-center justify-center space-x-0.5 shadow-xs"
                            >
                              <span>+ Carton</span>
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddWholesaleDispense(product, 'Piece', 1);
                              }}
                              className="px-1.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-200 font-bold rounded text-[9px] border border-amber-800/60 flex items-center justify-center space-x-0.5 shadow-xs"
                            >
                              <span>+ Piece</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Quick Variant Matrix Pills (Footwear / Perfume / Garments) */}
                      {(product.businessType === 'FOOTWEAR' ||
                        product.businessType === 'GARMENTS' ||
                        product.businessType === 'PERFUME' ||
                        isPerfume ||
                        isFootwear ||
                        isGarments ||
                        (Array.isArray(product.variants) && product.variants.some((v) => v.size || v.color))) && (() => {
                        const vars = Array.isArray(product.variants) ? product.variants : [];
                        const uniqueColors = [...new Set(vars.map((v) => (v.color || '').trim()).filter(Boolean))];
                        const varPrices = vars.map((v) => Number(v.price ?? v.salePrice ?? price)).filter((n) => n > 0);
                        const hasMixedPrices = varPrices.length > 1 && Math.min(...varPrices) !== Math.max(...varPrices);
                        return (
                        <div className="my-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-[10px]">
                          <div className="flex items-center justify-between text-slate-300 font-bold mb-1 gap-1">
                            <span className="flex items-center gap-1 truncate">
                              <span>{isPerfume ? '🧪' : isGarments ? '👕' : '👟'}</span>
                              <span className="truncate">
                                {isPerfume
                                  ? 'Volumes / Sizes:'
                                  : uniqueColors.length > 1
                                  ? `${uniqueColors.length} Colors • Sizes:`
                                  : 'Available Sizes:'}
                              </span>
                            </span>
                            <span className="text-[9px] text-emerald-400 font-mono font-bold flex-shrink-0">
                              {vars.length} {isPerfume ? 'Options' : 'Pairs'}
                            </span>
                          </div>
                          {uniqueColors.length > 0 && !isPerfume && (
                            <div className="text-[9px] text-slate-400 mb-1 truncate">
                              Colors: <span className="text-slate-200 font-semibold">{uniqueColors.join(', ')}</span>
                            </div>
                          )}
                          <div className="flex flex-wrap gap-1">
                            {vars.slice(0, 5).map((v, vIdx) => {
                              const vStock =
                                v.stockQuantity !== undefined
                                  ? Number(v.stockQuantity)
                                  : Number(product.stockQuantity);
                              const vPrice = Number(v.price ?? v.salePrice ?? price);
                              const isVarOut = vStock <= 0;
                              return (
                                <button
                                  key={vIdx}
                                  type="button"
                                  disabled={isVarOut}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSelectVariant(product, v);
                                  }}
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-black transition active:scale-95 flex items-center gap-0.5 ${
                                    isVarOut
                                      ? 'opacity-40 bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-800'
                                      : 'bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/80 shadow-xs'
                                  }`}
                                  title={`${isPerfume ? 'Volume' : 'Size'}: ${v.size}${v.color ? ` (${v.color})` : ''} • ${formatCurrency(vPrice)} • ${vStock} left`}
                                >
                                  <span>{v.size || 'Std'}</span>
                                  {v.color && uniqueColors.length > 1 && (
                                    <span className="text-[8px] text-cyan-300 font-bold">
                                      {v.color.slice(0, 3)}
                                    </span>
                                  )}
                                  {hasMixedPrices && vPrice > 0 ? (
                                    <span className="text-[8px] text-amber-300 font-mono">
                                      {vPrice}
                                    </span>
                                  ) : (
                                    <span className="text-[8px] opacity-75 font-mono">({vStock})</span>
                                  )}
                                </button>
                              );
                            })}
                            {vars.length > 5 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedVariantColorFilter('ALL');
                                  setSelectedProductForVariants(product);
                                }}
                                className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-slate-800 text-slate-300 hover:bg-slate-700"
                              >
                                +{vars.length - 5}
                              </button>
                            )}
                          </div>
                        </div>
                        );
                      })()}

                    {/* Price & Live Stock Row */}
                    <div className="pt-2 border-t border-slate-800/80 space-y-1">
                      <div className="flex items-baseline justify-between gap-1">
                        {(() => {
                          const vars = Array.isArray(product.variants) ? product.variants : [];
                          const vPrices = vars
                            .map((v) => Number(v.price ?? v.salePrice ?? price))
                            .filter((n) => n > 0);
                          const minP = vPrices.length ? Math.min(...vPrices) : price;
                          const maxP = vPrices.length ? Math.max(...vPrices) : price;
                          return (
                            <div className="text-sm sm:text-base font-black text-emerald-400 truncate">
                              {vPrices.length > 1 && minP !== maxP
                                ? `${formatCurrency(minP)} – ${maxP.toLocaleString()}`
                                : formatCurrency(price)}
                            </div>
                          );
                        })()}
                        <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
                          /{product.unitType || (product.businessType === 'PHARMACY' ? 'box' : product.businessType === 'FOOTWEAR' ? 'pair' : 'pc')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[10px]">
                        {isExpired ? (
                          <span className="text-rose-400 font-black">Expired (Blocked)</span>
                        ) : isOutOfStock ? (
                          <span className="text-rose-400 font-black">Out of stock</span>
                        ) : isLowStock ? (
                          <span className="text-amber-400 font-bold">
                            Low: {remainingStock} left
                          </span>
                        ) : (
                          <span className="text-slate-400 font-medium font-mono">
                            Stock: {remainingStock}
                          </span>
                        )}
                        <span className={`text-[10px] font-bold ${isExpired ? 'text-rose-500' : 'text-cyan-400'}`}>
                          {isExpired ? '✕ Blocked' : product.stripsPerBox > 1 ? '⚡ Pack Options' : '+ Add'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Size / Color / Serving Variant Picker Modal */}
      {selectedProductForVariants && (
        <Modal
          isOpen={!!selectedProductForVariants}
          onClose={() => setSelectedProductForVariants(null)}
          title={`Order Customization: ${selectedProductForVariants.title}`}
          maxWidth="max-w-md"
        >
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl">
              <img
                src={getSafeImageUrl(selectedProductForVariants.image, selectedProductForVariants.category, selectedProductForVariants.title)}
                alt={selectedProductForVariants.title}
                onError={(e) => handleImageError(e, selectedProductForVariants.category, selectedProductForVariants.title)}
                className="w-12 h-12 rounded-lg object-cover bg-slate-200 dark:bg-slate-700 border border-slate-200 dark:border-slate-700"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {selectedProductForVariants.title}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Base Price: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(selectedProductForVariants.price)}</span> • {selectedProductForVariants.category}
                </p>
              </div>
            </div>

            {/* Restaurant Serving Options */}
            {Array.isArray(selectedProductForVariants?.servingOptions) && selectedProductForVariants.servingOptions.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Select Serving / Portion Size (سائز منتخب کریں):
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(selectedProductForVariants.servingOptions || []).map((opt, idx) => {
                    const isSelected = selectedServing?.name === opt.name;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedServing(opt)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between min-h-[48px] ${
                          isSelected
                            ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-slate-950 dark:text-white ring-2 ring-emerald-500/40 shadow-sm'
                            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-black">{opt.name}</span>
                        <span className="text-xs sm:text-sm font-black text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(opt.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Restaurant Add-ons / Modifiers */}
            {Array.isArray(selectedProductForVariants?.addons) && selectedProductForVariants.addons.length > 0 && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Add-ons / Modifiers (اختیاری لوازمات):
                </label>
                <div className="flex flex-wrap gap-2">
                  {(selectedProductForVariants.addons || []).map((add, idx) => {
                    const isAdded = selectedAddons.some((a) => a.name === add.name);
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedAddons((prev) =>
                            isAdded ? prev.filter((a) => a.name !== add.name) : [...prev, add]
                          );
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition flex items-center space-x-1.5 min-h-[40px] select-none ${
                          isAdded
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-500'
                            : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-emerald-500 hover:bg-white dark:hover:bg-slate-750'
                        }`}
                      >
                        <span className={isAdded ? 'font-black' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                          {isAdded ? '✓' : '+'}
                        </span>
                        <span>{add.name}</span>
                        {add.price > 0 && (
                          <span className={isAdded ? 'text-emerald-100 font-extrabold' : 'text-slate-600 dark:text-slate-400 font-semibold'}>
                            (+{formatCurrency(add.price)})
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Restaurant Kitchen Note */}
            {(selectedProductForVariants.servingOptions?.length > 0 ||
              selectedProductForVariants.addons?.length > 0 ||
              selectedProductForVariants.businessType === 'RESTAURANT_CAFE') && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                  Kitchen / Prep Note (باورچی کے لیے نوٹ):
                </label>
                <input
                  type="text"
                  value={kitchenNote}
                  onChange={(e) => setKitchenNote(e.target.value)}
                  placeholder="e.g. Extra spicy, less oil, no mayo"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm min-h-[44px] bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition shadow-xs"
                />
              </div>
            )}

            {/* Standard Retail Variants (Color Filter + Per-Size Pricing) */}
            {selectedProductForVariants.variants && selectedProductForVariants.variants.length > 0 && (() => {
              const allVars = selectedProductForVariants.variants || [];
              const uniqueColors = [...new Set(allVars.map((v) => (v.color || '').trim()).filter(Boolean))];
              const visibleVars =
                selectedVariantColorFilter === 'ALL'
                  ? allVars
                  : allVars.filter((v) => (v.color || '').trim() === selectedVariantColorFilter);

              return (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                    {isPerfume
                      ? `Available Volumes & Decants / ملی لیٹر و تولہ (${allVars.length})`
                      : `Select Color & Size (${allVars.length})`}
                  </label>
                </div>

                {/* Color Filter Tabs when Multiple Colors Exist */}
                {uniqueColors.length > 1 && (
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    <button
                      type="button"
                      onClick={() => setSelectedVariantColorFilter('ALL')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                        selectedVariantColorFilter === 'ALL'
                          ? 'bg-slate-900 dark:bg-emerald-600 text-white border-slate-900 dark:border-emerald-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      All Colors ({allVars.length})
                    </button>
                    {uniqueColors.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setSelectedVariantColorFilter(col)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                          selectedVariantColorFilter === col
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {col}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                  {visibleVars.map((variant, idx) => {
                    const varStock = variant.stockQuantity !== undefined ? Number(variant.stockQuantity) : Number(selectedProductForVariants.stockQuantity);
                    const isVarOut = varStock <= 0;
                    const varPrice = Number(variant.price ?? variant.salePrice ?? selectedProductForVariants.price);

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isVarOut}
                        onClick={() => handleSelectVariant(selectedProductForVariants, variant)}
                        className={`p-3.5 rounded-2xl border text-left transition flex flex-col justify-between active:scale-95 min-h-[68px] ${
                          isVarOut
                            ? 'opacity-50 border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 cursor-not-allowed'
                            : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:ring-1 hover:ring-emerald-500/50 bg-white dark:bg-slate-850 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 cursor-pointer shadow-xs'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                            {variant.size ? `Size: ${variant.size}` : 'Standard'}
                          </span>
                          {variant.color && (
                            <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                              {variant.color}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-700 text-xs">
                          <span className="font-black text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(varPrice)}
                          </span>
                          <span className={`text-[11px] font-bold ${isVarOut ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`}>
                            {isVarOut ? 'Out of stock' : `${varStock} in stock`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              );
            })()}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedProductForVariants(null)}
                className="px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
              >
                Cancel
              </button>
              {(selectedProductForVariants.servingOptions?.length > 0 ||
                selectedProductForVariants.addons?.length > 0 ||
                selectedProductForVariants.businessType === 'RESTAURANT_CAFE') && (
                <button
                  type="button"
                  onClick={() => handleAddRestaurantItem()}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5 min-h-[44px]"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>
                    Add to Order (
                    {formatCurrency(
                      (selectedServing ? Number(selectedServing.price) : Number(selectedProductForVariants.price)) +
                        selectedAddons.reduce((sum, a) => sum + (Number(a.price) || 0), 0)
                    )}
                    )
                  </span>
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Pharmacy Pack Breakdown Selector Modal (Box / Strip / Loose Tablet) */}
      {pharmacyDispenseProduct && (
        <Modal
          isOpen={!!pharmacyDispenseProduct}
          onClose={() => {
            setPharmacyDispenseProduct(null);
            setPharmacyQty(1);
          }}
          title={`Dispense Medicine: ${pharmacyDispenseProduct.title || pharmacyDispenseProduct.name}`}
          maxWidth="max-w-md"
        >
          {(() => {
            const prod = pharmacyDispenseProduct;
            const stripsPerBox = Number(prod.stripsPerBox) || 1;
            const tabletsPerStrip = Number(prod.tabletsPerStrip) || 1;
            const baseBoxPrice = Number(prod.price || prod.salePrice || 0);
            const totalTablets = stripsPerBox * tabletsPerStrip;

            const boxPriceVal = Number(prod.boxPrice) > 0 ? Number(prod.boxPrice) : baseBoxPrice;
            const stripPriceVal = Number(prod.stripPrice) > 0 ? Number(prod.stripPrice) : Math.round(baseBoxPrice / stripsPerBox);
            const loosePriceVal = Number(prod.loosePrice) > 0 ? Number(prod.loosePrice) : Math.round((baseBoxPrice / totalTablets) * 100) / 100;

            const selectedUnitPrice =
              pharmacyUnitMode === 'Strip'
                ? stripPriceVal
                : pharmacyUnitMode === 'Loose'
                ? loosePriceVal
                : boxPriceVal;

            const unitMultiplier =
              pharmacyUnitMode === 'Strip'
                ? 1 / stripsPerBox
                : pharmacyUnitMode === 'Loose'
                ? 1 / totalTablets
                : 1;

            const stockBoxes = Number(prod.stockQuantity || prod.stock || 0);
            const totalStockDeduction = Number((pharmacyQty * unitMultiplier).toFixed(3));
            const hasEnoughStock = totalStockDeduction <= stockBoxes;

            return (
              <div className="space-y-4">
                {/* Medicine info header */}
                <div className="p-3 bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800/80 rounded-xl">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">
                        {prod.title || prod.name}
                      </h4>
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-300 mt-0.5">
                        💊 {[prod.genericName || prod.formulaName, prod.strength].filter(Boolean).join(' • ')}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-teal-200/80 dark:bg-teal-900 text-teal-900 dark:text-teal-200">
                      {prod.category || 'Tablets'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-teal-200/60 dark:border-teal-800/60 text-[10px] font-mono text-slate-600 dark:text-slate-300 flex-wrap">
                    {prod.batchNumber && <span>Batch: {prod.batchNumber}</span>}
                    {prod.expiryDate && (
                      <span>
                        • Expiry: {new Date(prod.expiryDate).toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' })}
                      </span>
                    )}
                    <span>• In Stock: {stockBoxes} Boxes</span>
                  </div>
                </div>

                {/* Pack Breakdown Options (Box / Strip / Loose) */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
                    Select Dispensing Unit (پیکنگ منتخب کریں):
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {/* Box */}
                    <button
                      type="button"
                      onClick={() => setPharmacyUnitMode('Box')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col justify-between min-h-[64px] ${
                        pharmacyUnitMode === 'Box'
                          ? 'border-teal-600 dark:border-teal-500 bg-teal-50 dark:bg-teal-950/70 text-slate-950 dark:text-white ring-2 ring-teal-500/40 shadow-sm'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-black">Full Box</span>
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                        {formatCurrency(boxPriceVal)}
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400">
                        1 Box ({stripsPerBox} Strips)
                      </span>
                    </button>

                    {/* Strip */}
                    <button
                      type="button"
                      onClick={() => setPharmacyUnitMode('Strip')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col justify-between min-h-[64px] ${
                        pharmacyUnitMode === 'Strip'
                          ? 'border-teal-600 dark:border-teal-500 bg-teal-50 dark:bg-teal-950/70 text-slate-950 dark:text-white ring-2 ring-teal-500/40 shadow-sm'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-black">Strip (پتا)</span>
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                        {formatCurrency(stripPriceVal)}
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400">
                        {tabletsPerStrip > 1 ? `${tabletsPerStrip} Tabs/Strip` : '1 Strip'}
                      </span>
                    </button>

                    {/* Loose Tablet */}
                    <button
                      type="button"
                      onClick={() => setPharmacyUnitMode('Loose')}
                      className={`p-2.5 rounded-xl border text-center transition flex flex-col justify-between min-h-[64px] ${
                        pharmacyUnitMode === 'Loose'
                          ? 'border-teal-600 dark:border-teal-500 bg-teal-50 dark:bg-teal-950/70 text-slate-950 dark:text-white ring-2 ring-teal-500/40 shadow-sm'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <span className="text-xs font-black">Loose (کھلی گولی)</span>
                      <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
                        {formatCurrency(loosePriceVal)}
                      </span>
                      <span className="text-[9px] text-slate-500 dark:text-slate-400">
                        Per Tablet
                      </span>
                    </button>
                  </div>
                </div>

                {/* Quantity Stepper & Quick Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Dispensing Quantity:
                    </label>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Unit: {pharmacyUnitMode}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setPharmacyQty((prev) => Math.max(1, prev - 1))}
                      className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-black text-lg flex items-center justify-center transition active:scale-95"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      value={pharmacyQty}
                      onChange={(e) => setPharmacyQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-24 text-center py-2 text-lg font-black bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setPharmacyQty((prev) => prev + 1)}
                      className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-black text-lg flex items-center justify-center transition active:scale-95"
                    >
                      +
                    </button>
                  </div>

                  {/* Quick Qty Shortcuts */}
                  <div className="flex items-center justify-center gap-2 pt-1">
                    {[1, 2, 5, 10, 20].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setPharmacyQty(q)}
                        className={`px-3 py-1 text-xs font-bold rounded-lg border transition ${
                          pharmacyQty === q
                            ? 'bg-teal-600 text-white border-teal-500'
                            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-500'
                        }`}
                      >
                        +{q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Stock & Total Calculation Preview */}
                <div className="p-3 bg-slate-100 dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-750 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-600 dark:text-slate-400">Total Price:</span>
                    <span className="text-base text-teal-600 dark:text-teal-400 font-black">
                      {formatCurrency(selectedUnitPrice * pharmacyQty)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700/80 pt-1.5">
                    <span>Stock Deduction Impact:</span>
                    <span className={hasEnoughStock ? 'font-mono font-bold text-slate-700 dark:text-slate-300' : 'font-bold text-rose-500'}>
                      {totalStockDeduction} box equivalent ({hasEnoughStock ? `${stockBoxes} available` : 'Insufficient Stock!'})
                    </span>
                  </div>
                  {Number(prod.maxDiscountPercent) > 0 && (
                    <div className="flex items-center justify-between text-[11px] text-amber-600 dark:text-amber-400 font-semibold pt-1">
                      <span>Max Discount Guard:</span>
                      <span>Up to {prod.maxDiscountPercent}% off allowed</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPharmacyDispenseProduct(null);
                      setPharmacyQty(1);
                    }}
                    className="px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!hasEnoughStock}
                    onClick={() => handleAddPharmacyDispense()}
                    className={`px-5 py-2.5 font-black text-xs sm:text-sm rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5 min-h-[44px] ${
                      hasEnoughStock
                        ? 'bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-slate-950'
                        : 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>
                      Add {pharmacyQty} {pharmacyUnitMode} ({formatCurrency(selectedUnitPrice * pharmacyQty)})
                    </span>
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Generic / Salt Formula Substitutes Modal */}
      {substituteModalProduct && (
        <Modal
          isOpen={!!substituteModalProduct}
          onClose={() => setSubstituteModalProduct(null)}
          title={`Salt Formula Substitutes: ${substituteModalProduct.genericName || substituteModalProduct.formulaName || 'Formula'}`}
          maxWidth="max-w-xl"
        >
          {(() => {
            const currentFormula = (
              substituteModalProduct.genericName ||
              substituteModalProduct.formulaName ||
              ''
            ).toLowerCase().trim();

            const substitutes = safeProducts.filter((p) => {
              if (p._id === substituteModalProduct._id) return false;
              const pFormula = (p.genericName || p.formulaName || '').toLowerCase().trim();
              return pFormula && currentFormula && (pFormula.includes(currentFormula) || currentFormula.includes(pFormula));
            });

            return (
              <div className="space-y-4">
                {/* Reference Medicine Card */}
                <div className="p-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                        Selected Medicine (منتخب دوا)
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {substituteModalProduct.title || substituteModalProduct.name}
                      </h4>
                      <p className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                        Active Formula: {substituteModalProduct.genericName || substituteModalProduct.formulaName} • {substituteModalProduct.strength}
                      </p>
                    </div>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(substituteModalProduct.price || substituteModalProduct.salePrice)}
                    </span>
                  </div>
                </div>

                {/* Substitutes List Header */}
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span>Available In-Stock Alternatives ({substitutes.length})</span>
                  <span className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                    Matching Salt Formula
                  </span>
                </div>

                {/* Substitutes Listing */}
                {!substitutes || substitutes.length === 0 ? (
                  <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-900/40">
                    <Pill className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      No Alternative Brands Found
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                      Currently no other products in inventory share the active salt formula "{substituteModalProduct?.genericName || substituteModalProduct?.formulaName}".
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {(substitutes || []).map((sub) => {
                      const subStock = Number(sub.stockQuantity || sub.stock || 0);
                      const isSubOut = subStock <= 0;
                      const subExpDate = sub.expiryDate ? new Date(sub.expiryDate) : null;
                      const isSubExpired = subExpDate && subExpDate.getTime() < Date.now();
                      const isSubNearExp = subExpDate && !isSubExpired && (subExpDate.getTime() - Date.now()) <= (30 * 24 * 60 * 60 * 1000);
                      const subPrice = Number(sub.price || sub.salePrice || 0);

                      return (
                        <div
                          key={sub._id}
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
                            isSubExpired
                              ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 opacity-75'
                              : isSubOut
                              ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 opacity-60'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-850 hover:border-teal-500 shadow-xs'
                          }`}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                {sub.title || sub.name}
                              </h5>
                              {isSubExpired ? (
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-rose-600 text-white">
                                  🚫 Expired
                                </span>
                              ) : isSubNearExp ? (
                                <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-500 text-slate-950">
                                  ⚠️ Near Expiry
                                </span>
                              ) : null}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium flex-wrap">
                              <span>Strength: <strong className="text-teal-600 dark:text-teal-400">{sub.strength || 'Standard'}</strong></span>
                              <span>•</span>
                              <span>Stock: <strong className={subStock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}>{subStock} {sub.packType || 'Boxes'}</strong></span>
                              {sub.batchNumber && (
                                <>
                                  <span>•</span>
                                  <span className="font-mono">B#: {sub.batchNumber}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0">
                            <div className="text-right">
                              <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(subPrice)}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                /{sub.packType || 'box'}
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={isSubExpired || isSubOut}
                              onClick={() => {
                                setSubstituteModalProduct(null);
                                handleItemTap(sub);
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-black transition active:scale-95 flex items-center space-x-1 min-h-[40px] ${
                                isSubExpired || isSubOut
                                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                  : 'bg-teal-600 hover:bg-teal-500 text-white shadow-md'
                              }`}
                            >
                              <PlusCircle className="w-3.5 h-3.5" />
                              <span>{sub.stripsPerBox > 1 ? 'Pack Options' : '+ Add'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSubstituteModalProduct(null)}
                    className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[40px]"
                  >
                    Close
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Wholesale Carton & Pack Dispense Modal */}
      {wholesaleDispenseProduct && (
        <Modal
          isOpen={Boolean(wholesaleDispenseProduct)}
          onClose={() => setWholesaleDispenseProduct(null)}
          title={`📦 Wholesale Pack Selector • ${wholesaleDispenseProduct.title || wholesaleDispenseProduct.name}`}
          maxWidth="max-w-md"
        >
          {(() => {
            const prod = wholesaleDispenseProduct;
            const piecesPerCarton = Number(prod.piecesPerCarton || prod.cartonSize || 1);
            const basePiecePrice = Number(prod.price || prod.salePrice || 0);
            const cartonPrice =
              priceTier === 'RETAIL' && Number(prod.retailCartonPrice) > 0
                ? Number(prod.retailCartonPrice)
                : priceTier === 'RETAIL' && Number(prod.retailPrice) > 0
                ? Number(prod.retailPrice) * piecesPerCarton
                : Number(prod.wholesalePrice || (basePiecePrice * piecesPerCarton));
            const wholesalePiecePrice =
              Number(prod.wholesalePiecePrice) > 0
                ? Number(prod.wholesalePiecePrice)
                : Math.round(((Number(prod.wholesalePrice) || (basePiecePrice * piecesPerCarton)) / piecesPerCarton) * 100) / 100;
            const retailPrice = Number(prod.retailPrice) > 0 ? Number(prod.retailPrice) : basePiecePrice;

            const selectedUnitPrice =
              wholesaleUnitMode === 'Carton'
                ? cartonPrice
                : (priceTier === 'RETAIL' && retailPrice > 0 ? retailPrice : wholesalePiecePrice);
            const lineSubtotal = Math.round(selectedUnitPrice * wholesaleQty * 100) / 100;
            const currentStock = Number(prod.stock !== undefined ? prod.stock : prod.stockQuantity || 0);

            return (
              <div className="space-y-4">
                {/* Active Pricing Tier Pill */}
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                  <div className="flex items-center space-x-2">
                    <span className="text-base">{priceTier === 'WHOLESALE' ? '📦' : '🏷️'}</span>
                    <div>
                      <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                        Active Tier: {priceTier === 'WHOLESALE' ? 'Wholesale Party Rate' : 'Retail Counter Rate'}
                      </span>
                      <div className="text-[10px] text-amber-700 dark:text-amber-300">
                        {piecesPerCarton} units per carton
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePriceTier && togglePriceTier()}
                    className="text-[10px] font-black underline text-amber-800 dark:text-amber-300"
                  >
                    Switch Tier
                  </button>
                </div>

                {/* Packaging Mode Selector */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setWholesaleUnitMode('Carton')}
                    className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center ${
                      wholesaleUnitMode === 'Carton'
                        ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200 font-black ring-1 ring-amber-500'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-lg">📦</span>
                    <span className="text-xs font-extrabold mt-1">Full Carton</span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5">{piecesPerCarton} pcs / ctn</span>
                    <span className="text-xs font-black text-amber-600 dark:text-amber-400 mt-1">
                      {formatCurrency(cartonPrice)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWholesaleUnitMode('Piece')}
                    className={`p-3 rounded-xl border text-center transition flex flex-col items-center justify-center ${
                      wholesaleUnitMode === 'Piece'
                        ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200 font-black ring-1 ring-amber-500'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-lg">🏷️</span>
                    <span className="text-xs font-extrabold mt-1">Single Piece</span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5">Individual unit</span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-1">
                      {formatCurrency(priceTier === 'RETAIL' && retailPrice > 0 ? retailPrice : wholesalePiecePrice)}
                    </span>
                  </button>
                </div>

                {/* Quantity Input with Fast Preset Buttons */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Quantity to Add ({wholesaleUnitMode}):
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min="1"
                      value={wholesaleQty}
                      onChange={(e) => setWholesaleQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full px-3 py-2 text-base font-black bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
                    />
                    <div className="flex items-center gap-1">
                      {[1, 2, 5, 10, 20].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setWholesaleQty(q)}
                          className={`px-2.5 py-2 text-xs font-bold rounded-xl border transition ${
                            wholesaleQty === q
                              ? 'bg-amber-600 text-white border-amber-600'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Calculated Line Subtotal & Stock Summary */}
                <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Available Stock:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{currentStock} pieces</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Rate applied:</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                      {formatCurrency(selectedUnitPrice)} / {wholesaleUnitMode}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-black pt-1 border-t border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400">
                    <span>Line Total:</span>
                    <span>{formatCurrency(lineSubtotal)}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setWholesaleDispenseProduct(null)}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddWholesaleDispense()}
                    className="px-5 py-2.5 text-xs font-black text-white bg-amber-600 hover:bg-amber-500 rounded-xl shadow-md transition flex items-center space-x-1.5"
                  >
                    <span>+ Add {wholesaleQty} {wholesaleUnitMode}{wholesaleQty > 1 ? 's' : ''}</span>
                    <span>({formatCurrency(lineSubtotal)})</span>
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Universal Live Camera Barcode & QR Scanner Modal */}
      <BarcodeCameraModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onScan={handleCameraScanned}
        title="POS Camera Barcode & QR Scanner"
        subtitle={`Live camera scanner for ${activeBusinessType} inventory and counter billing`}
      />
    </div>
  );
};

export default ProductGrid;
