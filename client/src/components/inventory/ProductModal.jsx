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
import { formatCurrency } from '../../utils/currency';
import { useAuth } from '../../context/AuthContext';
import { parseBarcodePayload, playScanBeep, useBarcodeScanner } from '../../utils/barcodeScanner';
import {
  AlertCircle,
  Percent,
  DollarSign,
  Lock,
  Plus,
  Trash2,
  Layers,
  ShoppingBag,
  Sparkles,
  Pill,
  Shirt,
  Calendar,
  Package,
  Camera,
  Barcode,
  CheckCircle2,
  X,
} from 'lucide-react';

export const INDUSTRY_PRESETS = Object.values(VERTICAL_CONFIGS);

export const generateBusinessSku = (bType = 'GRO') => generateVerticalSku(bType);

const VARIANT_PRESETS = {
  FOOTWEAR: {
    sizes: ['6', '7', '8', '9', '10', '11', '12', '13', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48'],
    colors: ['Black', 'Brown', 'Tan', 'Camel', 'Navy', 'White', 'Grey', 'Maroon', 'Olive'],
    sizeLabel: 'Shoe Size',
    colorLabel: 'Color',
  },
  GARMENTS: {
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    colors: ['Black', 'White', 'Navy', 'Grey', 'Red', 'Blue'],
    sizeLabel: 'Garment Size',
    colorLabel: 'Color',
  },
  PERFUME: {
    sizes: ['3ml', '6ml', '12ml', '50ml', '100ml', '1/4 Tola', '1/2 Tola', '1 Tola'],
    colors: ['Attar / Oil', 'EDP Spray', 'EDT Spray', 'Body Spray', 'Pure Oud'],
    sizeLabel: 'Volume (ملی لیٹر و تولہ)',
    colorLabel: 'Fragrance Type',
  },
  COSMETICS: {
    sizes: ['15ml', '30ml', '50ml', '100ml', '150ml', 'Standard', 'Palette', 'Full Size'],
    colors: ['Fair 01', 'Ivory 02', 'Beige 03', 'Natural Sand', 'Warm Honey', 'Ruby Red 205', 'Nude Rose', 'Velvet Plum'],
    sizeLabel: 'Volume / Size (ml/g)',
    colorLabel: 'Shade / Color',
  },
  RESTAURANT_CAFE: {
    sizes: ['Single', 'Double', 'Regular', 'Medium', 'Large', 'Half', 'Full'],
    colors: ['Spicy', 'Mild', 'Extra Cheese', 'No Mayo', 'Desi Ghee', 'Special'],
    sizeLabel: 'Portion / Serving Size',
    colorLabel: 'Taste / Style',
  },
  PHARMACY: {
    sizes: ['10s Strip', '20s Box', '30s Box', '100s Box', '60ml', '120ml', 'Loose Tablet'],
    colors: ['500mg', '250mg', '1000mg', '10mg', '20mg', '40mg', '100ml', 'Standard'],
    sizeLabel: 'Pack Type / Unit',
    colorLabel: 'Dosage / Strength',
  },
  WHOLESALE: {
    sizes: ['Carton (Master Pack)', 'Half Carton', 'Outer Box', 'Single Piece / Unit', 'Shrink Wrap Pack', 'Bundle'],
    colors: ['Standard Wholesale', 'Party A Rate', 'Party B Rate', 'Retail Rate', 'Export Pack'],
    sizeLabel: 'Packing Unit',
    colorLabel: 'Pricing / Pack Grade',
  },
  SUPERMARKET: {
    sizes: ['Small', 'Medium', 'Large', 'Family Pack', '1kg', '5kg', '500g', '250g'],
    colors: ['Standard', 'Economy', 'Premium', 'Organic'],
    sizeLabel: 'Size / Pack',
    colorLabel: 'Variant / Grade',
  },
  GENERAL_STORE: {
    sizes: ['Small', 'Medium', 'Large', 'Family Pack', '1kg', '5kg'],
    colors: ['Standard', 'Red', 'Blue', 'Green'],
    sizeLabel: 'Size / Pack',
    colorLabel: 'Color / Type',
  },
};

const ProductModal = ({
  isOpen,
  onClose,
  onSave,
  product,
  categories = [],
  initialBarcode = '',
  initialData = null,
}) => {
  const { user, planLimits, businessType: authBusinessType } = useAuth();
  const allowFractionalUnits = planLimits?.allowFractionalUnits ?? true;
  const storeDefaultBusinessType = useMemo(() => {
    const raw =
      user?.businessType ||
      user?.tenant?.businessType ||
      authBusinessType ||
      localStorage.getItem('naveedpos_business_type') ||
      'SUPERMARKET';
    return normalizeBusinessType(raw);
  }, [user, authBusinessType]);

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
    name: '',
    sku: '',
    barcode: '',
    category: '',
    price: '',
    salePrice: '',
    costPrice: '',
    stockQuantity: '',
    stock: '',
    lowStockAlert: '5',
    minStockAlert: '5',
    businessType: storeDefaultBusinessType,
    unitType: 'piece',
    allowFractional: false,
    cartonSize: '1',
    cartonPrice: '',
    description: '',
    brand: '',
    manufacturer: '',
    shade: '',
    genericName: '',
    strength: '',
    packType: 'Box',
    batchNumber: '',
    expiryDate: '',
    stripsPerBox: '10',
    tabletsPerStrip: '10',
    stripPrice: '',
    loosePrice: '',
    boxPrice: '',
    maxDiscountPercent: '0',
    piecesPerCarton: '24',
    wholesalePrice: '',
    retailPrice: '',
    wholesalePiecePrice: '',
    minOrderQty: '1',
    articleCode: '',
    color: '',
    soleMaterial: '',
    genderFit: 'Men',
    fabric: '',
    piecesSet: 'Stitched 1-Piece',
    fragranceType: 'Attar / Concentrated Oil',
    scentNotes: '',
    volumeWeight: '',
    portionSize: 'Regular',
    kitchenStation: 'Main Kitchen',
    prepTimeMinutes: '15',
    kitchenNote: '',
    isAvailable: true,
  });

  const [variants, setVariants] = useState([]);
  const [servingOptions, setServingOptions] = useState([]);
  const [addons, setAddons] = useState([]);
  const [newVariant, setNewVariant] = useState({
    size: '',
    color: '',
    sku: '',
    price: '',
    stockQuantity: '',
  });
  const [showVariantSection, setShowVariantSection] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [scanConfirmation, setScanConfirmation] = useState(null);

  const prevIsOpenRef = useRef(false);
  const prevInitialBarcodeRef = useRef(initialBarcode);
  const prevProductRef = useRef(product);

  // Sync state when product prop changes or modal opens
  useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    const initialBarcodeChanged =
      initialBarcode &&
      typeof initialBarcode === 'string' &&
      initialBarcode.trim() !== '' &&
      initialBarcode !== prevInitialBarcodeRef.current;
    const productChanged = product !== prevProductRef.current;

    prevIsOpenRef.current = isOpen;
    prevInitialBarcodeRef.current = initialBarcode;
    prevProductRef.current = product;

    if (justOpened || initialBarcodeChanged || productChanged) {
      setScanConfirmation(null);
      if (product) {
        const prodBarcode = product.barcode || product.sku || '';
        const prodPrice = product.salePrice !== undefined ? product.salePrice : product.price;
        const prodStock = product.stock !== undefined ? product.stock : product.stockQuantity;
        const bType = normalizeBusinessType(product.businessType || storeDefaultBusinessType);
        const vertCfg = getVerticalConfig(bType);

        setFormData({
          title: product.title || product.name || '',
          name: product.name || product.title || '',
          sku: prodBarcode,
          barcode: prodBarcode,
          category: product.category || vertCfg.defaultCat || 'General',
          price: prodPrice !== undefined ? String(prodPrice) : '',
          salePrice: prodPrice !== undefined ? String(prodPrice) : '',
          costPrice: product.costPrice !== undefined ? String(product.costPrice) : '',
          stockQuantity: prodStock !== undefined ? String(prodStock) : '0',
          stock: prodStock !== undefined ? String(prodStock) : '0',
          lowStockAlert: String(product.lowStockAlert ?? product.minStockAlert ?? '5'),
          minStockAlert: String(product.minStockAlert ?? product.lowStockAlert ?? '5'),
          businessType: bType,
          unitType: product.unitType || vertCfg.defaultUnit || 'piece',
          allowFractional: Boolean(product.allowFractional),
          cartonSize: String(product.cartonSize || 1),
          cartonPrice: product.cartonPrice !== undefined ? String(product.cartonPrice) : '',
          description: product.description || '',
          brand: product.brand || '',
          manufacturer: product.manufacturer || product.brand || '',
          shade: product.shade || '',
          genericName: product.genericName || product.formulaName || '',
          strength: product.strength || '',
          packType: product.packType || 'Box',
          batchNumber: product.batchNumber || '',
          expiryDate: product.expiryDate ? String(product.expiryDate).slice(0, 10) : '',
          stripsPerBox: String(product.stripsPerBox || 10),
          tabletsPerStrip: String(product.tabletsPerStrip || 10),
          stripPrice: product.stripPrice !== undefined ? String(product.stripPrice) : '',
          loosePrice: product.loosePrice !== undefined ? String(product.loosePrice) : '',
          boxPrice: product.boxPrice !== undefined ? String(product.boxPrice) : '',
          maxDiscountPercent: String(product.maxDiscountPercent || 0),
          piecesPerCarton: String(product.piecesPerCarton || product.cartonSize || 24),
          wholesalePrice: product.wholesalePrice !== undefined ? String(product.wholesalePrice) : '',
          retailPrice: product.retailPrice !== undefined ? String(product.retailPrice) : '',
          wholesalePiecePrice: product.wholesalePiecePrice !== undefined ? String(product.wholesalePiecePrice) : '',
          minOrderQty: String(product.minOrderQty || 1),
          articleCode: product.articleCode || '',
          color: product.color || '',
          soleMaterial: product.soleMaterial || '',
          genderFit: product.genderFit || 'Men',
          fabric: product.fabric || '',
          piecesSet: product.piecesSet || 'Stitched 1-Piece',
          fragranceType: product.fragranceType || 'Attar / Concentrated Oil',
          scentNotes: product.scentNotes || '',
          volumeWeight: product.volumeWeight || '',
          portionSize: product.portionSize || 'Regular',
          kitchenStation: product.kitchenStation || 'Main Kitchen',
          prepTimeMinutes: String(product.prepTimeMinutes || 15),
          kitchenNote: product.kitchenNote || '',
          isAvailable: product.isAvailable !== false,
        });

        const prodVariants = Array.isArray(product.variants) ? product.variants : [];
        setVariants(prodVariants);
        setServingOptions(Array.isArray(product.servingOptions) ? product.servingOptions : []);
        setAddons(Array.isArray(product.addons) ? product.addons : []);
        setShowVariantSection(prodVariants.length > 0 && !['FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS'].includes(bType));
        setImageUrl(product.image || product.imageUrl || '');
      } else {
        const defaultBType = storeDefaultBusinessType;
        const defaultPreset = getVerticalConfig(defaultBType);
        const initialSku = displayBarcode || generateBusinessSku(defaultBType);

        setFormData((prev) => ({
          title: initialBarcodeChanged ? prev.title : '',
          name: initialBarcodeChanged ? prev.name : '',
          sku: initialSku,
          barcode: initialSku,
          category: defaultPreset?.defaultCat || 'General',
          price: initialBarcodeChanged ? prev.price : '',
          salePrice: initialBarcodeChanged ? prev.salePrice : '',
          costPrice: initialBarcodeChanged ? prev.costPrice : '',
          stockQuantity:
            defaultBType === 'WHOLESALE'
              ? '120'
              : defaultBType === 'RESTAURANT_CAFE'
              ? '100'
              : '20',
          stock:
            defaultBType === 'WHOLESALE'
              ? '120'
              : defaultBType === 'RESTAURANT_CAFE'
              ? '100'
              : '20',
          lowStockAlert: '5',
          minStockAlert: '5',
          businessType: defaultBType,
          unitType: defaultPreset?.defaultUnit || 'piece',
          allowFractional: defaultBType === 'SUPERMARKET',
          cartonSize: '1',
          cartonPrice: '',
          description: initialBarcodeChanged ? prev.description : '',
          brand: initialBarcodeChanged ? prev.brand : '',
          manufacturer: initialBarcodeChanged ? prev.manufacturer : '',
          shade: initialBarcodeChanged ? prev.shade : '',
          genericName: initialBarcodeChanged ? prev.genericName : '',
          strength: initialBarcodeChanged ? prev.strength : '',
          packType: 'Box',
          batchNumber:
            (typeof initialData?.batchNumber === 'string' ? initialData.batchNumber : '') ||
            (defaultBType === 'PHARMACY'
              ? `B-${new Date().getFullYear().toString().slice(-2)}${Math.floor(100 + Math.random() * 900)}`
              : ''),
          expiryDate: typeof initialData?.expiryDate === 'string' ? initialData.expiryDate : '',
          stripsPerBox: '10',
          tabletsPerStrip: '10',
          stripPrice: '',
          loosePrice: '',
          boxPrice: '',
          maxDiscountPercent: '0',
          piecesPerCarton: '24',
          wholesalePrice: '',
          retailPrice: '',
          wholesalePiecePrice: '',
          minOrderQty: '1',
          articleCode: `${defaultPreset?.prefix || 'ITM'}-${Math.floor(100 + Math.random() * 900)}`,
          color: defaultBType === 'FOOTWEAR' ? 'Black' : defaultBType === 'GARMENTS' ? 'Navy' : '',
          soleMaterial: '',
          genderFit: 'Men',
          fabric: defaultBType === 'GARMENTS' ? 'Lawn / Summer' : '',
          piecesSet: 'Stitched 1-Piece',
          fragranceType: 'Attar / Concentrated Oil',
          scentNotes: '',
          volumeWeight: '',
          portionSize: 'Regular',
          kitchenStation: 'Main Kitchen',
          prepTimeMinutes: '15',
          kitchenNote: '',
          isAvailable: true,
        }));
        setVariants([]);
        setServingOptions(defaultBType === 'RESTAURANT_CAFE' ? [{ name: 'Regular', price: 0, costPrice: 0 }] : []);
        setAddons([]);
        setShowVariantSection(false);
        setImageUrl('');
      }
      setNewVariant({ size: '', color: '', sku: '', price: '', stockQuantity: '' });
      setErrorMsg('');
    }
  }, [product, isOpen, categories, storeDefaultBusinessType, displayBarcode, initialData, initialBarcode]);

  const priceNum = parseFloat(formData.price || formData.salePrice) || 0;
  const costNum = parseFloat(formData.costPrice) || 0;
  const profit = priceNum - costNum;
  const marginPct = priceNum > 0 ? ((profit / priceNum) * 100).toFixed(1) : 0;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: type === 'checkbox' ? checked : value };
      if (name === 'title') next.name = value;
      if (name === 'name') next.title = value;
      if (name === 'sku') next.barcode = value;
      if (name === 'barcode') next.sku = value;
      if (name === 'price') next.salePrice = value;
      if (name === 'salePrice') next.price = value;
      if (name === 'stockQuantity') next.stock = value;
      if (name === 'stock') next.stockQuantity = value;
      if (name === 'lowStockAlert') next.minStockAlert = value;
      if (name === 'minStockAlert') next.lowStockAlert = value;

      // Auto-compute pharmacy strip/loose rates from box price
      if (next.businessType === 'PHARMACY' && (name === 'price' || name === 'stripsPerBox' || name === 'tabletsPerStrip')) {
        const boxP = parseFloat(next.price) || 0;
        const strips = parseInt(next.stripsPerBox, 10) || 1;
        const tabs = parseInt(next.tabletsPerStrip, 10) || 1;
        if (boxP > 0) {
          if (!next.stripPrice || parseFloat(next.stripPrice) === 0 || name === 'price') {
            next.stripPrice = String(Math.round(boxP / strips));
          }
          if (!next.loosePrice || parseFloat(next.loosePrice) === 0 || name === 'price') {
            next.loosePrice = String(Math.round((boxP / (strips * tabs)) * 100) / 100);
          }
        }
      }

      // Auto-compute wholesale piece rate from carton wholesale price
      if (next.businessType === 'WHOLESALE' && (name === 'wholesalePrice' || name === 'piecesPerCarton')) {
        const ctnP = parseFloat(next.wholesalePrice) || 0;
        const pcs = parseInt(next.piecesPerCarton, 10) || 1;
        if (ctnP > 0 && pcs > 0) {
          next.wholesalePiecePrice = String(Math.round((ctnP / pcs) * 100) / 100);
          if (!next.price || parseFloat(next.price) === 0) {
            next.price = next.wholesalePiecePrice;
            next.salePrice = next.wholesalePiecePrice;
          }
        }
      }

      return next;
    });
  };

  const handleGenerateSku = () => {
    const newSku = generateBusinessSku(formData.businessType);
    setFormData((prev) => ({
      ...prev,
      sku: newSku,
      barcode: newSku,
    }));
  };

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

    setScanConfirmation({
      code: resolvedBarcode,
      hasExpiry: !!parsed.expiryDate,
      hasBatch: !!parsed.batchNumber,
    });
    setTimeout(() => {
      setScanConfirmation((prev) => (prev?.code === resolvedBarcode ? null : prev));
    }, 4500);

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

  // Hardware USB / Bluetooth Scanner Listener inside ProductModal
  useBarcodeScanner(handleScanDetected, {
    enabled: isOpen && !isCameraScannerOpen,
  });

  const handleAddVariant = () => {
    if (!newVariant.size && !newVariant.color) {
      setErrorMsg('Please specify at least a Size or Color for the variant.');
      return;
    }

    const varPrice = parseFloat(newVariant.price) || priceNum;
    const varStock = parseInt(newVariant.stockQuantity, 10) || 0;
    const baseSku = formData.sku || formData.barcode || 'ITM';
    const cleanSize = (newVariant.size || 'STD').replace(/[^a-zA-Z0-9]/g, '');
    const cleanColor = (newVariant.color || '').replace(/[^a-zA-Z0-9]/g, '');
    const autoSku =
      newVariant.sku.trim() ||
      `${baseSku}-${cleanSize}${cleanColor ? `-${cleanColor}` : ''}`.toUpperCase();

    setVariants((prev) => [
      ...prev,
      {
        size: newVariant.size.trim(),
        color: newVariant.color.trim(),
        sku: autoSku.toUpperCase(),
        stock: varStock,
        stockQuantity: varStock,
        price: varPrice,
        salePrice: varPrice,
        costPrice: Number(formData.costPrice || 0),
      },
    ]);

    setNewVariant({ size: '', color: '', sku: '', price: '', stockQuantity: '' });
  };

  const handleRemoveVariant = (index) => {
    setVariants((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateVariantField = (index, field, value) => {
    setVariants((prev) =>
      prev.map((v, idx) => {
        if (idx !== index) return v;
        if (field === 'price') {
          const num = parseFloat(value);
          const resolved = value === '' ? '' : (isNaN(num) ? 0 : num);
          return { ...v, price: resolved, salePrice: resolved };
        }
        if (field === 'stockQuantity') {
          const qty = Math.max(0, parseInt(value, 10) || 0);
          return { ...v, stock: qty, stockQuantity: qty };
        }
        return { ...v, [field]: value };
      })
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const titleVal = (formData.title || formData.name || '').trim();
    const skuVal = (formData.sku || formData.barcode || '').trim().toUpperCase();
    const variantPositivePrices = (Array.isArray(variants) ? variants : [])
      .map((v) => parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price))
      .filter((n) => !isNaN(n) && n > 0);
    const servingPositivePrices = (Array.isArray(servingOptions) ? servingOptions : [])
      .map((s) => parseFloat(s.price))
      .filter((n) => !isNaN(n) && n > 0);
    const rawPriceVal = parseFloat(formData.price || formData.salePrice || formData.wholesalePiecePrice);
    const priceVal =
      !isNaN(rawPriceVal) && rawPriceVal > 0
        ? rawPriceVal
        : variantPositivePrices.length > 0
        ? Math.min(...variantPositivePrices)
        : servingPositivePrices.length > 0
        ? Math.min(...servingPositivePrices)
        : NaN;

    if (!titleVal || !skuVal || !formData.category || isNaN(priceVal) || priceVal <= 0) {
      setErrorMsg('Please fill in required fields (Product Name, SKU/Barcode, Category, and a Price > 0 or per-size/portion prices).');
      return;
    }

    const normalizedVariantsForSave = (Array.isArray(variants) ? variants : []).map((v) => {
      const vp = parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price);
      const resolvedP = !isNaN(vp) && vp > 0 ? vp : priceVal;
      const vc = parseFloat(v.costPrice);
      const resolvedC = !isNaN(vc) && vc > 0 ? vc : (parseFloat(formData.costPrice) || 0);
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

    setIsSubmitting(true);
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (key === 'price' || key === 'salePrice') {
          data.append(key, String(priceVal));
        } else {
          data.append(key, formData[key]);
        }
      });
      if (imageUrl) {
        data.append('image', imageUrl);
      }
      data.append('variants', JSON.stringify(normalizedVariantsForSave));
      data.append('servingOptions', JSON.stringify(Array.isArray(servingOptions) ? servingOptions : []));
      data.append('addons', JSON.stringify(Array.isArray(addons) ? addons : []));

      await onSave(data, product?._id);
      onClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save product. Ensure SKU/Barcode is unique.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentPresets = VARIANT_PRESETS[formData.businessType] || VARIANT_PRESETS.GENERAL_STORE;
  const currentIndustry = getVerticalConfig(formData.businessType);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        product
          ? `Edit ${currentIndustry.label} Item`
          : displayBarcode
          ? `⚡ New Barcode Scanned — Add to Catalog Once`
          : `Add ${currentIndustry.label} Item`
      }
      subtitle={
        displayBarcode
          ? `Scanned code "${displayBarcode}" detected. Enter details once to enable instant barcode scanning.`
          : `Industry configured for ${currentIndustry.label}`
      }
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {Boolean(displayBarcode) && !product && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 rounded-xl flex items-center justify-between text-xs text-amber-900 dark:text-amber-200 animate-fadeIn">
            <div className="flex items-center gap-2">
              <Barcode className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>
                New Barcode: <strong className="font-mono">{displayBarcode}</strong> pre-filled below.
              </span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-200 dark:bg-amber-900/60 px-2 py-0.5 rounded text-amber-800 dark:text-amber-200">
              One-Time Setup
            </span>
          </div>
        )}
        {errorMsg && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl flex items-center text-xs text-red-700 dark:text-red-300 font-medium">
            <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* 1. Active Store Format Indicator Pill */}
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-slate-50 to-emerald-50/40 dark:from-slate-800/80 dark:to-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 text-xs shadow-xs">
          <div className="flex items-center space-x-2">
            <span className="text-xl">{currentIndustry.icon}</span>
            <div>
              <span className="font-black text-slate-800 dark:text-slate-100 block">
                {currentIndustry.label} Catalog
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Default SKU Prefix: <strong className="text-emerald-600 dark:text-emerald-400 font-mono">{currentIndustry.prefix}-</strong>
              </span>
            </div>
          </div>
          <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
            PREFIX: {currentIndustry.prefix}-
          </span>
        </div>

        {/* 2. Product Title, SKU, and Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Product Name / Title */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {currentIndustry.titleLabel}
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={currentIndustry.titlePlaceholder}
              required
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* SKU / Barcode */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                SKU / Barcode *
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setIsCameraScannerOpen(true)}
                  className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 bg-sky-50 dark:bg-sky-950/40 px-2 py-0.5 rounded-lg border border-sky-200 dark:border-sky-800"
                  title="Scan physical Barcode / QR with Camera"
                >
                  <Camera className="w-3 h-3" />
                  Scan
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateSku()}
                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-0.5"
                  title={`Generate new ${currentIndustry.prefix} SKU`}
                >
                  <Sparkles className="w-3 h-3" />
                  Auto-generate
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder={`e.g. ${currentIndustry.prefix}-1024 or scan barcode`}
                required
                className="w-full pl-3 pr-10 py-2 text-sm font-mono uppercase bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white font-bold"
              />
              <button
                type="button"
                onClick={() => setIsCameraScannerOpen(true)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
                title="Scan Barcode / QR with Camera"
              >
                <Barcode className="w-4 h-4" />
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

          {/* Category */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Category *
            </label>
            <select
              name="category"
              value={formData.category || currentIndustry.defaultCat}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            >
              {!currentIndustry.categories.includes(formData.category) && formData.category && (
                <option value={formData.category}>{formData.category}</option>
              )}
              {currentIndustry.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Selling Price */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {formData.businessType === 'PHARMACY'
                ? 'Box Selling Price (Rs.) *'
                : formData.businessType === 'WHOLESALE'
                ? 'Piece Standard Rate (Rs.) *'
                : ['FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE'].includes(formData.businessType)
                ? 'Base Selling Price (Rs.)'
                : 'Selling Price (Rs.) *'}
            </label>
            <input
              type="number"
              step="any"
              min="0"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="0.00"
              required={
                !(
                  (Array.isArray(variants) &&
                    variants.some((v) => parseFloat(v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : v.price) > 0)) ||
                  (Array.isArray(servingOptions) && servingOptions.some((s) => parseFloat(s.price) > 0))
                )
              }
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          {/* Cost Price */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Cost Price (Rs.)
            </label>
            <input
              type="number"
              step="any"
              min="0"
              name="costPrice"
              value={formData.costPrice}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Profit margin live preview */}
        {priceNum > 0 && costNum > 0 && (
          <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
            <span>Profit Margin:</span>
            <span className={profit >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-red-500'}>
              {formatCurrency(profit)} / unit ({marginPct}%)
            </span>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 3. SPECIALIZED 8-BUSINESS DOMAIN & VARIANT BUILDER                 */}
        {/* ------------------------------------------------------------------ */}
        <IndustryProductFields
          businessType={formData.businessType}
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

        {/* 4. Stock, Vertical Unit / Pack Type & Low Stock Alerts */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Stock Quantity */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {currentIndustry.totalStockLabel} ({formData.unitType || currentIndustry.defaultUnit}) *
            </label>
            <input
              type="number"
              min="0"
              name="stockQuantity"
              value={formData.stockQuantity}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Unit / Pack Type (یونٹ)
            </label>
            <select
              name="unitType"
              value={formData.unitType || currentIndustry.defaultUnit}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            >
              {!currentIndustry.units.some((u) => u.value === formData.unitType) && formData.unitType && (
                <option value={formData.unitType}>{formData.unitType}</option>
              )}
              {currentIndustry.units.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Low Stock Alert Threshold */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Low Stock Alert Limit
            </label>
            <input
              type="number"
              min="0"
              name="lowStockAlert"
              value={formData.lowStockAlert ?? '5'}
              onChange={handleChange}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* 5. Dynamic Multi-Variant Section (Footwear Sizes, Garment Fits, Perfumes) */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <Layers className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Industry Variants ({currentPresets?.sizeLabel || 'Size'} &amp; {currentPresets?.colorLabel || 'Color'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowVariantSection(!showVariantSection)}
              className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              {showVariantSection ? 'Hide Variants' : `+ Manage Variants (${variants.length})`}
            </button>
          </div>

          {showVariantSection && (
            <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              {/* Quick Helper Preset Pills */}
              <div className="space-y-2">
                {Array.isArray(currentPresets?.sizes) && currentPresets.sizes.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Quick Sizes:</span>
                    {(currentPresets.sizes || []).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setNewVariant((v) => ({ ...v, size: s }))}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                          newVariant.size === s
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {Array.isArray(currentPresets?.colors) && currentPresets.colors.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase text-slate-400">Quick Colors/Types:</span>
                    {(currentPresets.colors || []).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewVariant((v) => ({ ...v, color: c }))}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border transition ${
                          newVariant.color === c
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-emerald-500'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Add Variant Form Inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    {currentPresets?.sizeLabel || 'Size'}
                  </label>
                  <input
                    type="text"
                    value={newVariant.size}
                    onChange={(e) => setNewVariant({ ...newVariant, size: e.target.value })}
                    placeholder="e.g. 42 or XL"
                    className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    {currentPresets?.colorLabel || 'Color'}
                  </label>
                  <input
                    type="text"
                    value={newVariant.color}
                    onChange={(e) => setNewVariant({ ...newVariant, color: e.target.value })}
                    placeholder="e.g. Black"
                    className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Variant Price (Rs.)
                  </label>
                  <input
                    type="number"
                    value={newVariant.price}
                    onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
                    placeholder={formData.price || 'Price'}
                    className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={newVariant.stockQuantity}
                    onChange={(e) => setNewVariant({ ...newVariant, stockQuantity: e.target.value })}
                    placeholder="10"
                    className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex items-end">
                  <button
                    type="button"
                    onClick={() => handleAddVariant()}
                    className="w-full py-1.5 px-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg transition flex items-center justify-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Variant</span>
                  </button>
                </div>
              </div>

              {/* Render Existing Variants (Editable Price, Color & Stock per Size) */}
              {Array.isArray(variants) && variants.length > 0 && (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 px-1">
                    <span>Edit individual size/color prices &amp; stock directly below:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const sum = variants.reduce(
                          (acc, v) => acc + (Number(v.stock !== undefined ? v.stock : v.stockQuantity) || 0),
                          0
                        );
                        setFormData((p) => ({ ...p, stockQuantity: String(sum), stock: String(sum) }));
                      }}
                      className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      Sync Total Stock ({variants.reduce((acc, v) => acc + (Number(v.stock !== undefined ? v.stock : v.stockQuantity) || 0), 0)})
                    </button>
                  </div>
                  {(variants || []).map((v, idx) => {
                    const vStock = v.stock !== undefined ? v.stock : (v.stockQuantity ?? 0);
                    const vPrice = v.salePrice !== undefined && v.salePrice !== '' ? v.salePrice : (v.price ?? formData.price ?? '');
                    return (
                      <div
                        key={idx}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-black text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            {v.size ? `Size ${v.size}` : 'Std'}
                          </span>
                          <input
                            type="text"
                            value={v.color || ''}
                            onChange={(e) => handleUpdateVariantField(idx, 'color', e.target.value)}
                            placeholder="Color"
                            className="w-20 px-1.5 py-1 text-[11px] font-semibold rounded bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 outline-none"
                          />
                          <span className="hidden md:inline text-[10px] text-slate-400 font-mono truncate max-w-[90px]">
                            {v.sku}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0 ml-auto">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold">Rs.</span>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={vPrice}
                              onChange={(e) => handleUpdateVariantField(idx, 'price', e.target.value)}
                              className="w-20 px-1.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded outline-none"
                              title="Selling Price for this Size/Color"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold">Qty</span>
                            <input
                              type="number"
                              min="0"
                              value={vStock}
                              onChange={(e) => handleUpdateVariantField(idx, 'stockQuantity', e.target.value)}
                              className="w-14 px-1.5 py-1 text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded outline-none text-center"
                              title="Stock Quantity"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded transition"
                            title="Remove variant"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 6. Product Image Uploader */}
        <div>
          <ProductImageUploader
            value={imageUrl}
            onChange={(val) => setImageUrl(val)}
            label={
              formData.businessType === 'RESTAURANT_CAFE'
                ? 'Dish Photo (Optional - JPG, PNG, WEBP)'
                : 'Product Photo (Optional - JPG, PNG, WEBP)'
            }
          />
        </div>

        {/* 7. Action Buttons */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end space-x-2">
          <button
            type="button"
            onClick={() => onClose && onClose()}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 text-xs font-extrabold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl shadow-md transition disabled:opacity-50 active:scale-95"
          >
            {isSubmitting ? 'Saving...' : product ? 'Update Product' : 'Add to Inventory'}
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

export default ProductModal;
