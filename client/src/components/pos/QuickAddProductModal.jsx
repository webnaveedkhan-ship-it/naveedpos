import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Modal from '../common/Modal';
import BarcodeCameraModal from '../common/BarcodeCameraModal';
import ProductImageUploader from '../common/ProductImageUploader';
import IndustryProductFields from '../products/IndustryProductFields';
import {
  VERTICAL_CONFIGS,
  normalizeBusinessType,
  getVerticalConfig,
  generateVerticalSku,
} from '../../config/businessVerticals';
import { getOfflinePlaceholderImage } from '../../utils/offlineImage';
import { productService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { parseBarcodePayload, playScanBeep, useBarcodeScanner } from '../../utils/barcodeScanner';
import {
  PlusCircle,
  AlertCircle,
  Sparkles,
  Layers,
  Package,
  Pill,
  Shirt,
  Scissors,
  Check,
  CheckCircle2,
  X,
  Calendar,
  Tag,
  DollarSign,
  Camera,
  Barcode,
} from 'lucide-react';

export const BUSINESS_PRESETS = Object.values(VERTICAL_CONFIGS);

export const generateBusinessSku = (bType = 'GRO') => generateVerticalSku(bType);

const QuickAddProductModal = ({
  isOpen,
  onClose,
  onProductCreated,
  initialBarcode = '',
  initialData = null,
}) => {
  const { user, businessType: authBusinessType } = useAuth();
  const activeBusinessType = useMemo(() => {
    const raw =
      user?.businessType ||
      user?.tenant?.businessType ||
      authBusinessType ||
      localStorage.getItem('naveedpos_business_type') ||
      'SUPERMARKET';
    return normalizeBusinessType(raw);
  }, [user, authBusinessType]);

  const preset = useMemo(() => getVerticalConfig(activeBusinessType), [activeBusinessType]);

  const displayBarcode = useMemo(() => {
    if (typeof initialBarcode === 'string' && initialBarcode.trim()) {
      return initialBarcode.trim();
    }
    if (typeof initialData?.barcode === 'string' && initialData.barcode.trim()) {
      return initialData.barcode.trim();
    }
    if (typeof initialData?.sku === 'string' && initialData.sku.trim()) {
      return initialData.sku.trim();
    }
    return '';
  }, [initialBarcode, initialData]);

  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    category: '',
    price: '',
    costPrice: '',
    stockQuantity: '20',
    lowStockAlert: '5',
    unitType: 'piece',
    allowFractional: false,
    image: '',
    description: '',
    // Pharmacy
    genericName: '',
    manufacturer: '',
    strength: '',
    batchNumber: '',
    expiryDate: '',
    stripsPerBox: '10',
    tabletsPerStrip: '10',
    stripPrice: '',
    loosePrice: '',
    // Footwear & Garments specs
    articleCode: '',
    color: 'Black',
    soleMaterial: '',
    genderFit: 'Men',
    fabric: 'Wash & Wear',
    piecesSet: 'Stitched 1-Piece',
    // Perfume
    fragranceType: 'Attar / Concentrated Oil',
    brand: '',
    scentNotes: 'Amber, Woody, Rose',
    // Cosmetics
    shade: '',
    volumeWeight: '',
    // Restaurant
    portionSize: 'Regular',
    kitchenStation: 'Main Kitchen',
    prepTimeMinutes: '15',
    kitchenNote: '',
    isAvailable: true,
    // Wholesale
    piecesPerCarton: '24',
    wholesalePrice: '',
    wholesalePiecePrice: '',
    retailPrice: '',
    minOrderQty: '1',
    maxDiscountPercent: '0',
    packType: 'Box',
    cartonSize: '1',
    cartonPrice: '',
  });

  const [variants, setVariants] = useState([]);
  const [servingOptions, setServingOptions] = useState([]);
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [scanConfirmation, setScanConfirmation] = useState(null);

  const prevIsOpenRef = useRef(false);
  const prevInitialBarcodeRef = useRef(initialBarcode);

  // Re-initialize state strictly on modal initial open or external barcode prop changes
  useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    const initialBarcodeChanged =
      initialBarcode &&
      typeof initialBarcode === 'string' &&
      initialBarcode.trim() !== '' &&
      initialBarcode !== prevInitialBarcodeRef.current;

    prevIsOpenRef.current = isOpen;
    prevInitialBarcodeRef.current = initialBarcode;

    if (justOpened || initialBarcodeChanged) {
      setErrorMsg('');
      setScanConfirmation(null);
      const defaultGeneratedSku = generateBusinessSku(activeBusinessType);
      const prefilledSku = displayBarcode || defaultGeneratedSku;

      setFormData((prev) => ({
        ...prev,
        sku: prefilledSku,
        barcode: prefilledSku,
        category: initialBarcodeChanged
          ? prev.category
          : preset.categories.includes(prev.category)
          ? prev.category
          : preset.defaultCat,
        title: initialBarcodeChanged ? prev.title : '',
        price: initialBarcodeChanged ? prev.price : '',
        costPrice: initialBarcodeChanged ? prev.costPrice : '',
        stockQuantity:
          activeBusinessType === 'WHOLESALE'
            ? '120'
            : activeBusinessType === 'RESTAURANT_CAFE'
            ? '100'
            : '20',
        lowStockAlert: prev.lowStockAlert || '5',
        unitType: initialBarcodeChanged ? prev.unitType : preset.defaultUnit || 'piece',
        allowFractional: activeBusinessType === 'SUPERMARKET',
        image: initialBarcodeChanged ? prev.image : '',
        shade: initialBarcodeChanged ? prev.shade : '',
        volumeWeight: initialBarcodeChanged ? prev.volumeWeight : '',
        genericName: initialBarcodeChanged ? prev.genericName : '',
        manufacturer: initialBarcodeChanged ? prev.manufacturer : '',
        isAvailable: true,
        strength: initialBarcodeChanged ? prev.strength : '',
        batchNumber:
          (typeof initialData?.batchNumber === 'string' ? initialData.batchNumber : '') ||
          prev.batchNumber ||
          (activeBusinessType === 'PHARMACY'
            ? `B-${new Date().getFullYear().toString().slice(-2)}${Math.floor(100 + Math.random() * 900)}`
            : ''),
        expiryDate:
          (typeof initialData?.expiryDate === 'string' ? initialData.expiryDate : '') ||
          prev.expiryDate ||
          '',
        stripPrice: prev.stripPrice || '',
        loosePrice: prev.loosePrice || '',
        articleCode: prev.articleCode || `${preset.prefix}-${Math.floor(100 + Math.random() * 900)}`,
        wholesalePrice: prev.wholesalePrice || '',
        wholesalePiecePrice: prev.wholesalePiecePrice || '',
        retailPrice: prev.retailPrice || '',
      }));
      if (!initialBarcodeChanged) {
        setVariants([]);
        setServingOptions(activeBusinessType === 'RESTAURANT_CAFE' ? [{ name: 'Regular', price: 0, costPrice: 0 }] : []);
        setAddons([]);
      }
    }
  }, [isOpen, activeBusinessType, preset, displayBarcode, initialData, initialBarcode]);

  // Universal Barcode / QR Scan Handler (Live Camera & USB / Bluetooth hardware wedge)
  const handleScanDetected = useCallback((scannedCode, parsedPayload) => {
    if (!scannedCode) return;
    let codeStr = '';
    if (typeof scannedCode === 'string') {
      codeStr = scannedCode.trim();
    } else if (typeof scannedCode === 'object' && scannedCode?.barcode && typeof scannedCode.barcode === 'string') {
      codeStr = scannedCode.barcode.trim();
    } else {
      return;
    }
    if (!codeStr) return;

    const parsed = parsedPayload || parseBarcodePayload(codeStr);
    const resolvedBarcode = (parsed.barcode || codeStr).trim();

    // Play crisp POS scanner Beep
    playScanBeep();

    // Visual confirmation notification banner
    setScanConfirmation({
      code: resolvedBarcode,
      hasExpiry: !!parsed.expiryDate,
      hasBatch: !!parsed.batchNumber,
    });
    setTimeout(() => {
      setScanConfirmation((prev) => (prev?.code === resolvedBarcode ? null : prev));
    }, 4500);

    // Write exact decoded barcode directly into Barcode / SKU, and auto-fill batch/expiry
    setFormData((prev) => {
      const next = {
        ...prev,
        sku: resolvedBarcode,
        barcode: resolvedBarcode,
      };

      if (parsed.batchNumber) {
        next.batchNumber = parsed.batchNumber;
      }
      if (parsed.expiryDate) {
        next.expiryDate = parsed.expiryDate;
      }

      return next;
    });
  }, []);

  // Hardware USB / Bluetooth Scanner Listener inside QuickAddProductModal
  useBarcodeScanner(handleScanDetected, {
    enabled: isOpen && !isCameraScannerOpen,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value,
      };

      // Auto-compute pharmacy strip and loose prices if box price entered
      if (activeBusinessType === 'PHARMACY' && name === 'price' && parseFloat(value) > 0) {
        const boxP = parseFloat(value);
        const strips = parseInt(next.stripsPerBox, 10) || 1;
        const tabs = parseInt(next.tabletsPerStrip, 10) || 1;
        if (!next.stripPrice || parseFloat(next.stripPrice) === 0) {
          next.stripPrice = Math.round(boxP / strips);
        }
        if (!next.loosePrice || parseFloat(next.loosePrice) === 0) {
          next.loosePrice = Math.round((boxP / (strips * tabs)) * 100) / 100;
        }
      }

      // Auto-compute wholesale piece price if wholesale carton price entered
      if (activeBusinessType === 'WHOLESALE' && (name === 'wholesalePrice' || name === 'piecesPerCarton')) {
        const ctnP = parseFloat(name === 'wholesalePrice' ? value : next.wholesalePrice) || 0;
        const pcs = parseInt(name === 'piecesPerCarton' ? value : next.piecesPerCarton, 10) || 1;
        if (ctnP > 0 && pcs > 0) {
          next.wholesalePiecePrice = Math.round((ctnP / pcs) * 100) / 100;
          if (!next.price || parseFloat(next.price) === 0) {
            next.price = next.wholesalePiecePrice;
          }
        }
      }

      return next;
    });
  };

  const handleGenerateSku = () => {
    setFormData((prev) => ({
      ...prev,
      sku: generateBusinessSku(activeBusinessType),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const title = (formData.title || '').trim();
    const sku = (formData.sku || '').trim().toUpperCase();
    const variantPositivePrices = (Array.isArray(variants) ? variants : [])
      .map((v) => parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price))
      .filter((n) => !isNaN(n) && n > 0);
    const servingPositivePrices = (Array.isArray(servingOptions) ? servingOptions : [])
      .map((s) => parseFloat(s.price))
      .filter((n) => !isNaN(n) && n > 0);
    const rawPriceNum = parseFloat(formData.price || formData.wholesalePiecePrice);
    const priceNum =
      !isNaN(rawPriceNum) && rawPriceNum > 0
        ? rawPriceNum
        : variantPositivePrices.length > 0
        ? Math.min(...variantPositivePrices)
        : servingPositivePrices.length > 0
        ? Math.min(...servingPositivePrices)
        : NaN;

    if (!title) {
      setErrorMsg('Product title is required.');
      return;
    }
    if (!sku) {
      setErrorMsg('SKU / Barcode is required.');
      return;
    }
    if (isNaN(priceNum) || priceNum <= 0) {
      setErrorMsg(
        'Please enter either per-size/portion prices or a Selling Price greater than Rs. 0.'
      );
      return;
    }

    setLoading(true);

    try {
      const costNum = parseFloat(formData.costPrice) || 0;
      const minAlertNum = parseFloat(formData.lowStockAlert) || 5;
      let totalStock = parseFloat(formData.stockQuantity) || 0;
      const finalVariants = (Array.isArray(variants) ? variants : []).map((v) => {
        const vp = parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price);
        const resolvedP = !isNaN(vp) && vp > 0 ? vp : priceNum;
        const vc = parseFloat(v.costPrice);
        const resolvedC = !isNaN(vc) && vc > 0 ? vc : costNum;
        const vs = parseInt(v.stock !== undefined ? v.stock : v.stockQuantity, 10) || 0;
        return {
          ...v,
          price: resolvedP,
          salePrice: resolvedP,
          costPrice: resolvedC,
          stock: vs,
          stockQuantity: vs,
        };
      });
      if (finalVariants.length > 0) {
        const sumVarStock = finalVariants.reduce((sum, v) => sum + (v.stock || 0), 0);
        if (sumVarStock > 0) totalStock = sumVarStock;
      }

      const finalServingOptions =
        activeBusinessType === 'RESTAURANT_CAFE'
          ? (Array.isArray(servingOptions) && servingOptions.length > 0
              ? servingOptions.map((s) => ({
                  name: (s.name || 'Regular').trim(),
                  price: parseFloat(s.price) > 0 ? parseFloat(s.price) : priceNum,
                  costPrice: parseFloat(s.costPrice) || costNum,
                }))
              : [{ name: formData.portionSize || 'Regular', price: priceNum, costPrice: costNum }])
          : [];
      const finalAddons = activeBusinessType === 'RESTAURANT_CAFE' && Array.isArray(addons) ? addons : [];

      const piecesPerCartonNum = parseInt(formData.piecesPerCarton, 10) || 1;
      const wholesaleCartonPrice = parseFloat(formData.wholesalePrice) || (priceNum * piecesPerCartonNum);

      const payload = {
        name: title,
        title,
        barcode: sku,
        sku,
        category: (formData.category || preset.defaultCat).trim(),
        businessType: activeBusinessType,
        salePrice: priceNum,
        price: priceNum,
        sellingPrice: priceNum,
        costPrice: costNum,
        stock: totalStock,
        stockQuantity: totalStock,
        minStockAlert: minAlertNum,
        lowStockAlert: minAlertNum,
        lowStockThreshold: minAlertNum,
        unitType: formData.unitType || 'piece',
        allowFractional: Boolean(formData.allowFractional),
        cartonSize: Number(formData.cartonSize) || piecesPerCartonNum,
        piecesPerCarton: piecesPerCartonNum,
        cartonPrice: Number(formData.cartonPrice) || wholesaleCartonPrice,
        wholesalePrice: wholesaleCartonPrice,
        wholesalePiecePrice: parseFloat(formData.wholesalePiecePrice) || priceNum,
        retailPrice: parseFloat(formData.retailPrice) || priceNum,
        minOrderQty: parseInt(formData.minOrderQty, 10) || 1,
        image:
          (formData.image || '').trim() ||
          getOfflinePlaceholderImage(activeBusinessType, formData.title),
        description: (formData.description || '').trim(),
        // Pharmacy & Specs
        genericName: (formData.genericName || '').trim(),
        manufacturer: (formData.manufacturer || formData.brand || '').trim(),
        strength: (formData.strength || '').trim(),
        batchNumber: (formData.batchNumber || '').trim(),
        expiryDate: formData.expiryDate ? formData.expiryDate : null,
        packType:
          activeBusinessType === 'PHARMACY'
            ? formData.packType || 'Box'
            : preset.units.find((u) => u.value === (formData.unitType || preset.defaultUnit))?.label ||
              formData.packType ||
              'Piece',
        stripsPerBox: parseInt(formData.stripsPerBox, 10) || 1,
        tabletsPerStrip: parseInt(formData.tabletsPerStrip, 10) || 1,
        boxPrice: priceNum,
        stripPrice: parseFloat(formData.stripPrice) || Math.round(priceNum / (parseInt(formData.stripsPerBox, 10) || 1)),
        loosePrice: parseFloat(formData.loosePrice) || 0,
        maxDiscountPercent: parseFloat(formData.maxDiscountPercent) || 0,
        // Footwear & Garments
        articleCode: (formData.articleCode || formData.designNumber || '').trim(),
        color: (formData.color || formData.garmentColor || '').trim(),
        soleMaterial: (formData.soleMaterial || '').trim(),
        genderFit: (formData.genderFit || '').trim(),
        fabric: (formData.fabric || '').trim(),
        piecesSet: (formData.piecesSet || '').trim(),
        // Perfume
        fragranceType: (formData.fragranceType || '').trim(),
        brand: (formData.brand || '').trim(),
        scentNotes: (formData.scentNotes || '').trim(),
        // Cosmetics
        shade: (formData.shade || '').trim(),
        volumeWeight: (formData.volumeWeight || '').trim(),
        // Restaurant
        kitchenStation: (formData.kitchenStation || '').trim(),
        prepTimeMinutes: parseInt(formData.prepTimeMinutes, 10) || 15,
        kitchenNote: (formData.kitchenNote || '').trim(),
        isAvailable: formData.isAvailable !== false,
        servingOptions: finalServingOptions,
        addons: finalAddons,
        variants: finalVariants,
      };

      const res = await productService.createProduct(payload);
      if (res.data?.success) {
        if (onProductCreated) {
          onProductCreated(res.data.product);
        }
        onClose();
      }
    } catch (err) {
      console.error('Quick Add Product failed:', err);
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Failed to add product. Please check required fields.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        displayBarcode
          ? `⚡ New Barcode Scanned — Add to Catalog Once`
          : `Quick Add ${preset.label} Item`
      }
      subtitle={
        displayBarcode
          ? `Barcode "${displayBarcode}" detected. Enter details once to enable instant scanning.`
          : `Auto-prefixed with "${preset.prefix}-" and strictly configured for ${preset.label}`
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {Boolean(displayBarcode) && (
          <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 animate-fadeIn">
            <div className="flex items-center gap-2">
              <Barcode className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>
                New Barcode: <strong className="font-mono">{displayBarcode}</strong> pre-filled in SKU.
              </span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-200 dark:bg-amber-900/60 px-2 py-0.5 rounded text-amber-800 dark:text-amber-200">
              One-Time Setup
            </span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-900 rounded-xl flex items-center text-xs text-red-700 dark:text-red-300 font-semibold animate-fadeIn">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 1. Active Industry Format & SKU Prefix Header Pill */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-gradient-to-r from-slate-50 to-emerald-50/40 dark:from-slate-800/80 dark:to-emerald-950/20 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 text-xs shadow-xs">
          <div className="flex items-center space-x-2">
            <span className="text-xl">{preset.icon}</span>
            <div>
              <span className="font-black text-slate-900 dark:text-white block">
                {preset.label}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Category default: <strong className="text-emerald-600 dark:text-emerald-400">{preset.defaultCat}</strong>
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700 font-black tracking-wider">
              PREFIX: {preset.prefix}-
            </span>
          </div>
        </div>

        {/* 2. Product Title & Barcode / SKU */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              {preset.titleLabel}
            </label>
            <input
              type="text"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder={preset.titlePlaceholder}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white font-medium shadow-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-100">
                SKU / Barcode *
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCameraScannerOpen(true)}
                  className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 active:scale-95"
                  title="Scan physical barcode or GS1 code with camera"
                >
                  <Camera className="w-3 h-3" />
                  <span>Scan</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateSku()}
                  className="text-[10px] font-bold text-slate-500 dark:text-slate-400 hover:underline flex items-center gap-0.5"
                  title={`Generate new ${preset.prefix} SKU`}
                >
                  <Sparkles className="w-2.5 h-2.5" />
                  Auto
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                type="text"
                name="sku"
                required
                value={formData.sku}
                onChange={handleChange}
                placeholder={`e.g. ${preset.prefix}-1024 or scan barcode`}
                className="w-full pl-2.5 pr-8 py-2 text-xs font-mono font-black uppercase bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setIsCameraScannerOpen(true)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-500 active:scale-95 transition"
                title="Scan with Camera"
              >
                <Barcode className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Live Scanned Barcode Visual Confirmation Banner */}
            {scanConfirmation && (
              <div className="mt-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-between text-[11px] font-bold animate-fadeIn">
                <div className="flex items-center space-x-1.5 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                  <span className="text-[10px]">Scanned:</span>
                  <span className="font-mono font-black text-slate-900 dark:text-white bg-emerald-50 dark:bg-slate-900 px-1 py-0.5 rounded border border-emerald-500/30">
                    {scanConfirmation.code}
                  </span>
                  {scanConfirmation.hasExpiry && (
                    <span className="text-[9px] bg-cyan-950/80 text-cyan-300 px-1.5 py-0.2 rounded border border-cyan-700/50">
                      +Expiry
                    </span>
                  )}
                  {scanConfirmation.hasBatch && (
                    <span className="text-[9px] bg-indigo-950/80 text-indigo-300 px-1.5 py-0.2 rounded border border-indigo-700/50">
                      +Batch
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setScanConfirmation(null)}
                  className="p-0.5 hover:text-slate-900 dark:hover:text-white"
                  title="Dismiss notification"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. Category & Optional Note */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              Category (کیٹیگری) *
            </label>
            <select
              name="category"
              required
              value={formData.category || preset.defaultCat}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white font-medium"
            >
              {!preset.categories.includes(formData.category) && formData.category && (
                <option value={formData.category}>{formData.category}</option>
              )}
              {preset.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              Short Note / Description (اختیاری)
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="e.g. Brand, quality, or shelf note"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white font-medium"
            />
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* 4. DEDICATED 8-BUSINESS DOMAIN & VARIANT BUILDER                   */}
        {/* ------------------------------------------------------------------ */}
        <IndustryProductFields
          businessType={activeBusinessType}
          formData={formData}
          setFormData={setFormData}
          onFieldChange={handleChange}
          variants={variants}
          setVariants={setVariants}
          servingOptions={servingOptions}
          setServingOptions={setServingOptions}
          addons={addons}
          setAddons={setAddons}
        />

        {/* 5. Pricing: Selling Price & Cost Price */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              {activeBusinessType === 'PHARMACY'
                ? 'Box Selling Price Rs. (ڈبہ ریٹ) *'
                : activeBusinessType === 'WHOLESALE'
                ? 'Piece Standard Rate Rs. *'
                : ['FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE'].includes(activeBusinessType)
                ? 'Default Selling Price Rs. (اختیاری)'
                : 'Selling Price Rs. (فروخت قیمت) *'}
            </label>
            <input
              type="number"
              name="price"
              required={
                !(
                  (Array.isArray(variants) &&
                    variants.some((v) => parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price) > 0)) ||
                  (Array.isArray(servingOptions) && servingOptions.some((s) => parseFloat(s.price) > 0))
                )
              }
              min="0"
              step="any"
              value={formData.price}
              onChange={handleChange}
              placeholder={['FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE'].includes(activeBusinessType) ? 'Default Rs. (if per-item not set)' : '0.00'}
              className="w-full px-3 py-2 text-xs font-extrabold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-emerald-600 dark:text-emerald-400 placeholder-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              Cost Price Rs. (خرید قیمت)
            </label>
            <input
              type="number"
              name="costPrice"
              min="0"
              step="any"
              value={formData.costPrice}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white placeholder-slate-400 font-medium"
            />
          </div>
        </div>

        {/* 6. Stock Quantity, Unit / Pack Type & Low Stock Limit */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              {preset.stockLabel} ({formData.unitType || preset.defaultUnit}) *
            </label>
            <input
              type="number"
              name="stockQuantity"
              required
              min="0"
              value={formData.stockQuantity}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              Unit / Pack Type (یونٹ)
            </label>
            <select
              name="unitType"
              value={formData.unitType || preset.defaultUnit}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            >
              {!preset.units.some((u) => u.value === formData.unitType) && formData.unitType && (
                <option value={formData.unitType}>{formData.unitType}</option>
              )}
              {preset.units.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
              Low Stock Warning (الرٹ)
            </label>
            <input
              type="number"
              name="lowStockAlert"
              min="0"
              value={formData.lowStockAlert}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Product Photo Uploader */}
        <div>
          <ProductImageUploader
            value={formData.image}
            onChange={(val) => setFormData((prev) => ({ ...prev, image: val }))}
            label={activeBusinessType === 'RESTAURANT_CAFE' ? 'Dish Photo (Optional - JPG, PNG, WEBP)' : 'Product Photo (Optional - JPG, PNG, WEBP)'}
          />
        </div>

        {/* Actions */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => onClose && onClose()}
            className="w-full sm:w-auto min-h-[44px] justify-center flex items-center px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto min-h-[44px] justify-center px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md transition disabled:opacity-50 flex items-center space-x-1.5 active:scale-95"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Save &amp; Add to Catalog</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Camera Barcode & QR Scanner Modal */}
      <BarcodeCameraModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onScan={handleScanDetected}
        autoCloseOnScan={true}
        showContinuousToggle={false}
        title="Scan Barcode to Fill SKU"
        subtitle="Point camera at barcode or QR code to auto-fill product details"
      />
    </Modal>
  );
};

export default QuickAddProductModal;
