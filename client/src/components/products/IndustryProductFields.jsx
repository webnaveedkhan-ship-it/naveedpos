import React, { useState, useEffect, useMemo } from 'react';
import {
  Shirt,
  Layers,
  Plus,
  Trash2,
  X,
  Check,
  UtensilsCrossed,
  Sparkles,
  Pill,
  Package,
} from 'lucide-react';

import {
  COSMETICS_CATEGORY_OPTIONS,
  COSMETICS_UNIT_OPTIONS,
  COSMETICS_TITLE_PLACEHOLDER,
} from '../../config/businessVerticals';

export { COSMETICS_CATEGORY_OPTIONS, COSMETICS_UNIT_OPTIONS, COSMETICS_TITLE_PLACEHOLDER };

export const FOOTWEAR_SIZE_GROUPS = {
  UK: { label: 'UK / PK 5–12', sizes: ['5', '6', '7', '8', '9', '10', '11', '12'] },
  EU: { label: 'EU 36–46', sizes: ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'] },
  KIDS: { label: 'Kids 28–35', sizes: ['28', '29', '30', '31', '32', '33', '34', '35'] },
};

export const GARMENT_SIZE_GROUPS = {
  STD: { label: 'XS–XXL', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
  NUM: { label: '34–46', sizes: ['34', '36', '38', '40', '42', '44', '46'] },
};

export const FOOTWEAR_COLOR_PRESETS = [
  { name: 'Black', hex: '#1e293b' },
  { name: 'Brown', hex: '#78350f' },
  { name: 'Tan', hex: '#d97706' },
  { name: 'Camel', hex: '#c29049' },
  { name: 'Navy', hex: '#1e3a8a' },
  { name: 'White', hex: '#f8fafc' },
  { name: 'Grey', hex: '#64748b' },
  { name: 'Maroon', hex: '#881337' },
  { name: 'Mustard', hex: '#ca8a04' },
];

export const GARMENT_COLOR_PRESETS = [
  { name: 'Black', hex: '#1e293b' },
  { name: 'White', hex: '#f8fafc' },
  { name: 'Navy', hex: '#1e3a8a' },
  { name: 'Charcoal', hex: '#334155' },
  { name: 'Maroon', hex: '#881337' },
  { name: 'Olive', hex: '#4d7c0f' },
  { name: 'Beige', hex: '#d6c3a5' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Coral', hex: '#fb7185' },
];

export const PERFUME_VOLUME_PRESETS = [
  { size: '3ml (1/4 Tola)', priceMult: 0.3 },
  { size: '6ml (1/2 Tola)', priceMult: 0.55 },
  { size: '12ml (1 Tola)', priceMult: 1.0 },
  { size: '24ml (2 Tola)', priceMult: 1.9 },
  { size: '30ml Spray', priceMult: 1.3 },
  { size: '50ml Spray', priceMult: 1.75 },
  { size: '100ml Spray', priceMult: 2.8 },
];

export const COSMETICS_SHADE_PRESETS = [
  { name: 'Fair 01', hex: '#fde6d2', defaultVol: '30ml' },
  { name: 'Ivory 02', hex: '#f7d5b5', defaultVol: '30ml' },
  { name: 'Beige 03', hex: '#e4b88d', defaultVol: '30ml' },
  { name: 'Natural Sand', hex: '#d4a373', defaultVol: '30ml' },
  { name: 'Warm Honey', hex: '#b67d4b', defaultVol: '30ml' },
  { name: 'Ruby Red 205', hex: '#b91c1c', defaultVol: '4g Lipstick' },
  { name: 'Nude Rose', hex: '#d9777b', defaultVol: '4g Lipstick' },
  { name: 'Velvet Plum', hex: '#701a49', defaultVol: '4g Lipstick' },
];

export const RESTAURANT_PORTION_PRESETS = [
  'Half',
  'Full',
  'Regular',
  'Large',
  'Family Platter',
  'Small Pizza',
  'Medium Pizza',
  'Large Pizza',
];

export const RESTAURANT_ADDON_PRESETS = [
  { name: 'Extra Cheese', price: 100 },
  { name: 'Garlic Mayo Dip', price: 60 },
  { name: 'Zeera Raita', price: 80 },
  { name: 'Mint Chutney', price: 40 },
  { name: 'Naan / Paratha', price: 50 },
  { name: 'Cold Drink 345ml', price: 120 },
];

export const getSwatchHex = (name = '') => {
  const n = (name || '').toLowerCase();
  const all = [...FOOTWEAR_COLOR_PRESETS, ...GARMENT_COLOR_PRESETS, ...COSMETICS_SHADE_PRESETS];
  const hit = all.find((c) => n.includes(c.name.toLowerCase()));
  if (hit) return hit.hex;
  if (n.includes('red') || n.includes('ruby')) return '#dc2626';
  if (n.includes('blue')) return '#2563eb';
  if (n.includes('green') || n.includes('mint')) return '#10b981';
  if (n.includes('pink') || n.includes('rose')) return '#ec4899';
  if (n.includes('yellow') || n.includes('gold')) return '#eab308';
  if (n.includes('purple') || n.includes('plum')) return '#9333ea';
  if (n.includes('orange')) return '#f97316';
  return '#10b981';
};

const buildVariantSku = (baseSku, size, color) => {
  const s = (baseSku || 'ITM').toString().trim().toUpperCase();
  const sz = (size || 'STD').toString().replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const cl = (color || '').toString().replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase();
  return [s, sz, cl].filter(Boolean).join('-');
};

/**
 * Shared multi-color + per-size price/stock matrix for Footwear and Garments.
 */
const ColorSizePriceMatrix = ({
  mode, // 'FOOTWEAR' | 'GARMENTS'
  formData,
  setFormData,
  variants,
  setVariants,
  onFieldChange,
}) => {
  const isFootwear = mode === 'FOOTWEAR';
  const sizeGroups = isFootwear ? FOOTWEAR_SIZE_GROUPS : GARMENT_SIZE_GROUPS;
  const colorPresets = isFootwear ? FOOTWEAR_COLOR_PRESETS : GARMENT_COLOR_PRESETS;
  const defaultGroupKey = isFootwear ? 'UK' : 'STD';
  const unitWord = isFootwear ? 'pairs' : 'pcs';

  const [sizeGroupKey, setSizeGroupKey] = useState(defaultGroupKey);
  const [activeColor, setActiveColor] = useState('Black');
  const [customColorInput, setCustomColorInput] = useState('');
  const [customSizeInput, setCustomSizeInput] = useState('');
  const [customSizes, setCustomSizes] = useState([]);
  const [showPerSizeCost, setShowPerSizeCost] = useState(false);

  // Detect existing EU/Kids/Numeric sizes or primary color when editing a saved product
  const activeColors = useMemo(() => {
    const list = [];
    (Array.isArray(variants) ? variants : []).forEach((v) => {
      const c = (v?.color || '').trim();
      if (c && !list.some((x) => x.toLowerCase() === c.toLowerCase())) {
        list.push(c);
      }
    });
    if (list.length === 0) {
      const fallbackColor = (formData.color || (isFootwear ? 'Black' : 'Navy')).split(',')[0].trim() || 'Black';
      list.push(fallbackColor);
    }
    return list;
  }, [variants, formData.color, isFootwear]);

  // Keep activeColor aligned with existing colors when switching products
  useEffect(() => {
    if (!activeColors.some((c) => c.toLowerCase() === activeColor.toLowerCase())) {
      setActiveColor(activeColors[0] || 'Black');
    }
  }, [activeColors, activeColor]);

  // Auto-detect size standard if existing variants contain EU (39..48) or Kids (28..35)
  useEffect(() => {
    if (!Array.isArray(variants) || variants.length === 0) return;
    const varSizes = variants.map((v) => String(v?.size || '').trim()).filter(Boolean);
    if (isFootwear) {
      if (varSizes.some((s) => ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46', '47', '48'].includes(s))) {
        setSizeGroupKey('EU');
      } else if (varSizes.some((s) => ['28', '29', '30', '31', '32', '33', '34', '35'].includes(s))) {
        setSizeGroupKey('KIDS');
      }
    } else if (varSizes.some((s) => ['34', '36', '38', '40', '42', '44', '46'].includes(s))) {
      setSizeGroupKey('NUM');
    }
  }, [variants?.length, isFootwear]);

  const visibleSizes = useMemo(() => {
    const baseSizes = sizeGroups[sizeGroupKey]?.sizes || [];
    const existingForColor = (Array.isArray(variants) ? variants : [])
      .filter((v) => !v.color || v.color.toLowerCase() === activeColor.toLowerCase())
      .map((v) => String(v.size || '').trim())
      .filter(Boolean);

    const merged = [...baseSizes];
    [...customSizes, ...existingForColor].forEach((sz) => {
      if (sz && !merged.includes(sz)) merged.push(sz);
    });
    return merged;
  }, [sizeGroups, sizeGroupKey, customSizes, variants, activeColor]);

  const syncFormSummaryFromVariants = (nextVariants) => {
    const total = nextVariants.reduce(
      (sum, v) => sum + (parseInt(v?.stock !== undefined ? v.stock : v?.stockQuantity, 10) || 0),
      0
    );
    const colorsJoined = [...new Set(nextVariants.map((v) => (v.color || '').trim()).filter(Boolean))].join(', ');
    setFormData((prev) => ({
      ...prev,
      color: colorsJoined || prev.color,
      stockQuantity: String(total),
      stock: String(total),
    }));
  };

  const getCellVariant = (colorName, sz) => {
    return (Array.isArray(variants) ? variants : []).find(
      (v) =>
        String(v?.size || '').trim() === String(sz) &&
        ((v?.color || '').trim().toLowerCase() === colorName.toLowerCase() || (!v?.color && colorName === activeColors[0]))
    );
  };

  const updateCellField = (colorName, sz, field, val) => {
    setVariants((prev) => {
      const list = Array.isArray(prev) ? [...prev] : [];
      const idx = list.findIndex(
        (v) =>
          String(v?.size || '').trim() === String(sz) &&
          (v?.color || '').trim().toLowerCase() === colorName.toLowerCase()
      );
      const baseSku = formData.sku || formData.barcode || (isFootwear ? 'SHO' : 'GRM');
      const fallbackPrice = formData.price !== '' && formData.price !== undefined ? Number(formData.price) || '' : '';
      const fallbackCost = Number(formData.costPrice) || 0;

      const existing = idx > -1
        ? { ...list[idx] }
        : {
            size: String(sz),
            color: colorName,
            sku: buildVariantSku(baseSku, sz, colorName),
            stock: 0,
            stockQuantity: 0,
            price: fallbackPrice,
            salePrice: fallbackPrice,
            costPrice: fallbackCost,
          };

      if (field === 'stock') {
        const q = Math.max(0, parseInt(val, 10) || 0);
        existing.stock = q;
        existing.stockQuantity = q;
      } else if (field === 'price') {
        const parsed = val === '' ? '' : Math.max(0, parseFloat(val) || 0);
        existing.price = parsed;
        existing.salePrice = parsed;
      } else if (field === 'costPrice') {
        existing.costPrice = val === '' ? '' : Math.max(0, parseFloat(val) || 0);
      }

      if (idx > -1) {
        list[idx] = existing;
      } else {
        list.push(existing);
      }
      syncFormSummaryFromVariants(list);
      return list;
    });
  };

  const handleAddColor = (rawName) => {
    const clean = (rawName || '').trim();
    if (!clean) return;
    const hit = activeColors.find((c) => c.toLowerCase() === clean.toLowerCase());
    if (hit) {
      setActiveColor(hit);
      setCustomColorInput('');
      return;
    }

    const baseSku = formData.sku || formData.barcode || (isFootwear ? 'SHO' : 'GRM');
    const basePrice = Number(formData.price || formData.salePrice) || 0;
    const baseCost = Number(formData.costPrice) || 0;
    // Clone current color's price mapping as helpful starter for the new color
    const starterEntries = visibleSizes.map((sz) => {
      const existingCell = getCellVariant(activeColor, sz);
      const szPrice = existingCell?.price !== undefined && existingCell?.price !== '' ? Number(existingCell.price) : basePrice;
      const szCost = existingCell?.costPrice !== undefined && existingCell?.costPrice !== '' ? Number(existingCell.costPrice) : baseCost;
      return {
        size: String(sz),
        color: clean,
        sku: buildVariantSku(baseSku, sz, clean),
        stock: existingCell ? Number(existingCell.stockQuantity ?? existingCell.stock ?? 0) : 2,
        stockQuantity: existingCell ? Number(existingCell.stockQuantity ?? existingCell.stock ?? 0) : 2,
        price: szPrice || '',
        salePrice: szPrice || '',
        costPrice: szCost || 0,
      };
    });

    setVariants((prev) => {
      const next = [...(Array.isArray(prev) ? prev : []), ...starterEntries];
      syncFormSummaryFromVariants(next);
      return next;
    });
    setActiveColor(clean);
    setCustomColorInput('');
  };

  const handleRemoveColor = (colorToRemove) => {
    if (activeColors.length <= 1) return;
    setVariants((prev) => {
      const next = (Array.isArray(prev) ? prev : []).filter(
        (v) => (v.color || '').trim().toLowerCase() !== colorToRemove.toLowerCase()
      );
      syncFormSummaryFromVariants(next);
      return next;
    });
    if (activeColor.toLowerCase() === colorToRemove.toLowerCase()) {
      const remaining = activeColors.filter((c) => c.toLowerCase() !== colorToRemove.toLowerCase());
      setActiveColor(remaining[0] || 'Black');
    }
  };

  const handleCopyPricesToAllColors = () => {
    setVariants((prev) => {
      const list = Array.isArray(prev) ? [...prev] : [];
      const priceMap = {};
      const costMap = {};
      list
        .filter((v) => (v.color || '').trim().toLowerCase() === activeColor.toLowerCase())
        .forEach((v) => {
          priceMap[String(v.size)] = v.price;
          costMap[String(v.size)] = v.costPrice;
        });

      return list.map((v) => {
        const sKey = String(v.size);
        if (priceMap[sKey] !== undefined && priceMap[sKey] !== '') {
          return {
            ...v,
            price: priceMap[sKey],
            salePrice: priceMap[sKey],
            costPrice: costMap[sKey] !== undefined && costMap[sKey] !== '' ? costMap[sKey] : v.costPrice,
          };
        }
        return v;
      });
    });
  };

  const handleAddCustomSize = () => {
    const cleanSz = (customSizeInput || '').trim();
    if (!cleanSz) return;
    if (!customSizes.includes(cleanSz)) {
      setCustomSizes((prev) => [...prev, cleanSz]);
    }
    const existing = getCellVariant(activeColor, cleanSz);
    if (!existing) {
      updateCellField(activeColor, cleanSz, 'stock', 2);
    }
    setCustomSizeInput('');
  };

  const handleApplyQuickRunAllSizes = (qtyPerSize = 2) => {
    const baseSku = formData.sku || formData.barcode || (isFootwear ? 'SHO' : 'GRM');
    const basePrice = formData.price !== '' && formData.price !== undefined ? Number(formData.price) || '' : '';
    const baseCost = Number(formData.costPrice) || 0;

    setVariants((prev) => {
      const list = [...(Array.isArray(prev) ? prev : [])];
      visibleSizes.forEach((sz) => {
        const idx = list.findIndex(
          (v) =>
            String(v?.size || '').trim() === String(sz) &&
            (v?.color || '').trim().toLowerCase() === activeColor.toLowerCase()
        );
        if (idx > -1) {
          list[idx] = { ...list[idx], stock: qtyPerSize, stockQuantity: qtyPerSize };
        } else {
          list.push({
            size: String(sz),
            color: activeColor,
            sku: buildVariantSku(baseSku, sz, activeColor),
            stock: qtyPerSize,
            stockQuantity: qtyPerSize,
            price: basePrice,
            salePrice: basePrice,
            costPrice: baseCost,
          });
        }
      });
      syncFormSummaryFromVariants(list);
      return list;
    });
  };

  const totalPairsAcrossAll = (Array.isArray(variants) ? variants : []).reduce(
    (sum, v) => sum + (parseInt(v?.stock !== undefined ? v.stock : v?.stockQuantity, 10) || 0),
    0
  );

  return (
    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
      {/* Header Row + Size Standard Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
        <span className="flex items-center gap-1.5">
          {isFootwear ? <span>👟</span> : <Shirt className="w-4 h-4 text-purple-500" />}
          <span>
            {isFootwear
              ? 'Shoe Colors, Sizes (UK 5–12 / EU 36–46) & Per-Pair Price'
              : 'Garments Colors, Sizes (XS–XXL) & Per-Size Pricing'}
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
          {Object.entries(sizeGroups).map(([key, grp]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSizeGroupKey(key)}
              className={`px-2 py-0.5 rounded transition ${
                sizeGroupKey === key
                  ? 'bg-emerald-600 text-white font-bold shadow-xs'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {grp.label}
            </button>
          ))}
        </div>
      </div>

      {/* Article specs (Footwear: Article #, Sole/Material, Fit | Garments: Article / Brand #, Fabric / Season, Suit Set) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
            {isFootwear ? 'Article # / Model Code' : 'Article / Brand # (آرٹیکل / برانڈ)'}
          </label>
          <input
            type="text"
            name="articleCode"
            value={formData.articleCode || ''}
            onChange={onFieldChange}
            placeholder={isFootwear ? 'e.g. OXF-902 / CHP-401' : 'e.g. J. / Khaadi / ART-801'}
            className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold uppercase text-slate-900 dark:text-white"
          />
        </div>
        {isFootwear ? (
          <>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                Upper &amp; Sole Material
              </label>
              <input
                type="text"
                name="soleMaterial"
                value={formData.soleMaterial || ''}
                onChange={onFieldChange}
                placeholder="e.g. Cow Leather / PU / Tyre Sole"
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                Gender / Category Fit
              </label>
              <select
                name="genderFit"
                value={formData.genderFit || 'Men'}
                onChange={onFieldChange}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              >
                <option value="Men">Men / Gents</option>
                <option value="Women">Women / Ladies</option>
                <option value="Kids">Kids / Children</option>
                <option value="Unisex">Unisex</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                Fabric / Season (کپڑا / سیزن)
              </label>
              <input
                type="text"
                name="fabric"
                value={formData.fabric || ''}
                onChange={onFieldChange}
                placeholder="e.g. Lawn / Summer, Khaddar / Winter"
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
                Suit / Pieces Set
              </label>
              <select
                name="piecesSet"
                value={formData.piecesSet || 'Stitched 1-Piece'}
                onChange={onFieldChange}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              >
                <option value="Stitched 1-Piece">1-Piece Stitched / Kurti / Shirt</option>
                <option value="Stitched 2-Piece">2-Piece Suit</option>
                <option value="Stitched 3-Piece">3-Piece Luxury Suit</option>
                <option value="Unstitched Suit">Unstitched Fabric</option>
              </select>
            </div>
          </>
        )}
      </div>

      {/* Multi-Color Tabs & Add Different Colors */}
      <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Colors ({activeColors.length}):
          </span>
          <div className="flex items-center gap-3">
            {activeColors.length > 1 && (
              <button
                type="button"
                onClick={handleCopyPricesToAllColors}
                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Copy prices to all colors
              </button>
            )}
            <button
              type="button"
              onClick={() => handleApplyQuickRunAllSizes(isFootwear ? 4 : 3)}
              className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
              title="Fill quick opening stock for all sizes in active color"
            >
              Quick Fill +{isFootwear ? 4 : 3} {unitWord}/size
            </button>
          </div>
        </div>

        {/* Active Color Chips */}
        <div className="flex flex-wrap gap-1.5">
          {activeColors.map((col) => {
            const isSel = col.toLowerCase() === activeColor.toLowerCase();
            const colorCount = (Array.isArray(variants) ? variants : [])
              .filter((v) => (v.color || '').trim().toLowerCase() === col.toLowerCase())
              .reduce((s, v) => s + (parseInt(v.stock !== undefined ? v.stock : v.stockQuantity, 10) || 0), 0);

            return (
              <div
                key={col}
                className={`inline-flex items-center rounded-lg border text-[11px] font-bold transition ${
                  isSel
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveColor(col)}
                  className="px-2 py-1 flex items-center gap-1.5"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-white/60 flex-shrink-0"
                    style={{ backgroundColor: getSwatchHex(col) }}
                  />
                  <span>{col}</span>
                  <span className={`text-[9px] font-mono ${isSel ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    ({colorCount})
                  </span>
                </button>
                {activeColors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveColor(col)}
                    className={`pr-1.5 pl-0.5 py-1 ${isSel ? 'text-white/80 hover:text-rose-200' : 'text-slate-400 hover:text-rose-500'}`}
                    title={`Remove ${col}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Preset Color Pills & Custom Color Input */}
        <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-400 mr-0.5">+ Add Color:</span>
            {colorPresets
              .filter((c) => !activeColors.some((a) => a.toLowerCase() === c.name.toLowerCase()))
              .map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => handleAddColor(c.name)}
                  className="px-1.5 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 transition"
                >
                  <span
                    className="w-2 h-2 rounded-full border border-slate-300 dark:border-slate-600"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>+ {c.name}</span>
                </button>
              ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customColorInput}
                onChange={(e) => setCustomColorInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddColor(customColorInput);
                  }
                }}
                placeholder="Custom color (e.g. Burgundy, Coffee)"
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => handleAddColor(customColorInput)}
                className="px-2.5 py-1.5 bg-slate-900 dark:bg-emerald-600 text-white font-bold text-[11px] rounded-lg hover:opacity-90 transition whitespace-nowrap flex-shrink-0"
              >
                + Color
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={customSizeInput}
                onChange={(e) => setCustomSizeInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomSize();
                  }
                }}
                placeholder={isFootwear ? 'Custom size (e.g. 36, 37, 14)' : 'Custom size (e.g. Free Size, 48)'}
                className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={handleAddCustomSize}
                className="px-2.5 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold text-[11px] rounded-lg transition whitespace-nowrap flex-shrink-0"
              >
                + Size
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Per-Size Matrix Cards for Active Color */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-slate-300 inline-block"
              style={{ backgroundColor: getSwatchHex(activeColor) }}
            />
            <span>Editing {activeColor} — Qty &amp; Individual Price per Size:</span>
          </span>
          <button
            type="button"
            onClick={() => setShowPerSizeCost((v) => !v)}
            className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {showPerSizeCost ? 'Hide Cost' : '+ Cost / Size'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2">
          {visibleSizes.map((sz) => {
            const cell = getCellVariant(activeColor, sz);
            const cellStock = cell ? (cell.stock !== undefined ? cell.stock : cell.stockQuantity ?? 0) : 0;
            const cellPrice = cell?.salePrice !== undefined && cell?.salePrice !== '' ? cell.salePrice : (cell?.price ?? '');
            const cellCost = cell?.costPrice ?? '';

            return (
              <div
                key={sz}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-1.5"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                  <span className="text-[11px] font-black text-slate-800 dark:text-slate-200">
                    Size {sz}
                  </span>
                  <span className="text-[9px] text-slate-400 font-semibold">{unitWord}</span>
                </div>

                <div>
                  <label className="block text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={cellStock}
                    onChange={(e) => updateCellField(activeColor, sz, 'stock', e.target.value)}
                    className="w-full text-center px-1.5 py-1 text-xs font-black bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-emerald-600 dark:text-emerald-400"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                    Sale Price (Rs.)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={cellPrice}
                    onChange={(e) => updateCellField(activeColor, sz, 'price', e.target.value)}
                    placeholder={formData.price || 'Default'}
                    className="w-full text-center px-1.5 py-1 text-xs font-bold bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-lg outline-none text-slate-900 dark:text-white placeholder-slate-400"
                  />
                </div>

                {showPerSizeCost && (
                  <div>
                    <label className="block text-[9px] font-semibold text-slate-500 dark:text-slate-400 mb-0.5">
                      Cost (Rs.)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={cellCost}
                      onChange={(e) => updateCellField(activeColor, sz, 'costPrice', e.target.value)}
                      placeholder={formData.costPrice || 'Cost'}
                      className="w-full text-center px-1.5 py-1 text-[11px] font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-slate-700 dark:text-slate-200"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Totals */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
        <span className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
          Colors: <strong className="text-slate-900 dark:text-white">{activeColors.join(', ')}</strong>
        </span>
        <span className="text-emerald-600 dark:text-emerald-400 font-black">
          Total All {isFootwear ? 'Pairs' : 'Units'}: {totalPairsAcrossAll} {unitWord}
        </span>
      </div>
    </div>
  );
};

/**
 * Unified 8-Business Specification & Variant Builder shared by Inventory & Quick Add modals.
 */
const IndustryProductFields = ({
  businessType,
  formData,
  setFormData,
  onFieldChange,
  variants = [],
  setVariants,
  servingOptions = [],
  setServingOptions,
  addons = [],
  setAddons,
}) => {
  const normType = (businessType || 'GENERAL_STORE').toUpperCase();
  const [customPerfumeVol, setCustomPerfumeVol] = useState('');
  const [customShadeName, setCustomShadeName] = useState('');
  const [newPortionName, setNewPortionName] = useState('');
  const [newPortionPrice, setNewPortionPrice] = useState('');
  const [newAddonName, setNewAddonName] = useState('');
  const [newAddonPrice, setNewAddonPrice] = useState('');

  // 1. FOOTWEAR & GARMENTS
  if (normType === 'FOOTWEAR' || normType === 'GARMENTS') {
    return (
      <ColorSizePriceMatrix
        mode={normType}
        formData={formData}
        setFormData={setFormData}
        variants={variants}
        setVariants={setVariants}
        onFieldChange={onFieldChange}
      />
    );
  }

  // 2. PERFUMERY & ATTAR
  if (normType === 'PERFUME') {
    const activeVols = Array.isArray(variants) ? variants : [];
    const basePrice = Number(formData.price || formData.salePrice) || 1000;
    const baseCost = Number(formData.costPrice) || 0;

    const toggleVolume = (volName, mult = 1.0) => {
      setVariants((prev) => {
        const list = Array.isArray(prev) ? [...prev] : [];
        const existsIdx = list.findIndex((v) => (v.size || '').toLowerCase() === volName.toLowerCase());
        if (existsIdx > -1) {
          const next = list.filter((_, i) => i !== existsIdx);
          const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
          setFormData((f) => ({ ...f, stockQuantity: String(total), stock: String(total) }));
          return next;
        }
        const computedPrice = Math.round(basePrice * mult);
        const next = [
          ...list,
          {
            size: volName,
            color: formData.fragranceType || 'Attar / Oil',
            sku: buildVariantSku(formData.sku || 'PRF', volName, ''),
            stock: 6,
            stockQuantity: 6,
            price: computedPrice,
            salePrice: computedPrice,
            costPrice: baseCost > 0 ? Math.round(baseCost * mult) : 0,
          },
        ];
        const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
        setFormData((f) => ({ ...f, stockQuantity: String(total), stock: String(total) }));
        return next;
      });
    };

    const updateVolumeField = (idx, field, val) => {
      setVariants((prev) => {
        const next = (Array.isArray(prev) ? prev : []).map((v, i) => {
          if (i !== idx) return v;
          if (field === 'price') {
            const p = val === '' ? '' : Math.max(0, parseFloat(val) || 0);
            return { ...v, price: p, salePrice: p };
          }
          if (field === 'stock') {
            const q = Math.max(0, parseInt(val, 10) || 0);
            return { ...v, stock: q, stockQuantity: q };
          }
          return { ...v, [field]: val };
        });
        if (field === 'stock') {
          const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
          setFormData((f) => ({ ...f, stockQuantity: String(total), stock: String(total) }));
        }
        return next;
      });
    };

    return (
      <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 rounded-xl border border-purple-200 dark:border-purple-800/60 space-y-3">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-purple-900 dark:text-purple-200">
          <span>🧪</span>
          <span>Perfumery Volumes, Tola Weights &amp; Price per Size (ملی لیٹر و تولہ)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Concentration / Type (ارتکاز)
            </label>
            <select
              name="fragranceType"
              value={formData.fragranceType || 'Attar / Concentrated Oil'}
              onChange={onFieldChange}
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            >
              <option value="Attar / Concentrated Oil">Attar / Concentrated Oil</option>
              <option value="Perfume Spray (EDP)">Eau de Parfum (EDP)</option>
              <option value="Eau de Toilette (EDT)">Eau de Toilette (EDT)</option>
              <option value="Body Spray / Mist">Body Mist / Deo</option>
              <option value="Bakhoor / Oudh Wood">Oud &amp; Bakhoor</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Bottle Capacity (بوتل کی گنجائش)
            </label>
            <input
              type="text"
              name="volumeWeight"
              value={formData.volumeWeight || ''}
              onChange={onFieldChange}
              placeholder="e.g. 12ml / 1 Tola, 100ml"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Brand / Studio
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand || ''}
              onChange={onFieldChange}
              placeholder="e.g. Al-Rehab, Rasasi, J."
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Fragrance Notes / Family (خوشبو)
            </label>
            <input
              type="text"
              name="scentNotes"
              value={formData.scentNotes || ''}
              onChange={onFieldChange}
              placeholder="e.g. Oudh, Amber, Musk, Rose"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Select Volumes/Tolas */}
        <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-purple-200/80 dark:border-purple-800/50">
          <div className="flex flex-wrap gap-1.5">
            {PERFUME_VOLUME_PRESETS.map((pv) => {
              const isSelected = activeVols.some((v) => (v.size || '').toLowerCase() === pv.size.toLowerCase());
              return (
                <button
                  key={pv.size}
                  type="button"
                  onClick={() => toggleVolume(pv.size, pv.priceMult)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition flex items-center gap-1 ${
                    isSelected
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3" />}
                  <span>{pv.size}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={customPerfumeVol}
              onChange={(e) => setCustomPerfumeVol(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (customPerfumeVol.trim()) {
                    toggleVolume(customPerfumeVol.trim(), 1);
                    setCustomPerfumeVol('');
                  }
                }
              }}
              placeholder="Custom volume (e.g. 5ml Tester, 15ml Roll-on)"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                if (customPerfumeVol.trim()) {
                  toggleVolume(customPerfumeVol.trim(), 1);
                  setCustomPerfumeVol('');
                }
              }}
              className="px-2.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] rounded-lg whitespace-nowrap"
            >
              + Add Volume
            </button>
          </div>
        </div>

        {/* Editable Selected Volumes Grid */}
        {activeVols.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {activeVols.map((v, idx) => (
              <div
                key={idx}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800/60 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-purple-700 dark:text-purple-300 truncate">{v.size}</span>
                  <button
                    type="button"
                    onClick={() => toggleVolume(v.size)}
                    className="text-slate-400 hover:text-rose-500 p-0.5"
                    title="Remove volume"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-500 font-semibold">Bottles Qty</label>
                    <input
                      type="number"
                      min="0"
                      value={v.stockQuantity ?? v.stock ?? 0}
                      onChange={(e) => updateVolumeField(idx, 'stock', e.target.value)}
                      className="w-full px-2 py-1 text-xs font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 font-semibold">Price (Rs.)</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={v.price ?? ''}
                      onChange={(e) => updateVolumeField(idx, 'price', e.target.value)}
                      className="w-full px-2 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none text-center"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 3. COSMETICS & BEAUTY
  if (normType === 'COSMETICS') {
    const activeShades = Array.isArray(variants) ? variants : [];
    const basePrice = Number(formData.price || formData.salePrice) || 1200;

    const addShadeVariant = (shadeName, defaultVol = '30ml') => {
      const clean = (shadeName || '').trim();
      if (!clean) return;
      if (activeShades.some((v) => (v.color || v.shade || '').toLowerCase() === clean.toLowerCase())) return;
      const resolvedVol = (formData.volumeWeight || '').trim() || defaultVol;
      setVariants((prev) => {
        const next = [
          ...(Array.isArray(prev) ? prev : []),
          {
            size: resolvedVol,
            color: clean,
            shade: clean,
            sku: buildVariantSku(formData.sku || 'CSM', resolvedVol, clean),
            stock: 6,
            stockQuantity: 6,
            price: basePrice,
            salePrice: basePrice,
            costPrice: Number(formData.costPrice) || 0,
          },
        ];
        const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
        setFormData((f) => ({
          ...f,
          shade: next.map((x) => x.color || x.shade).filter(Boolean).join(', '),
          stockQuantity: String(total),
          stock: String(total),
        }));
        return next;
      });
    };

    const updateShadeField = (idx, field, val) => {
      setVariants((prev) => {
        const next = (Array.isArray(prev) ? prev : []).map((v, i) => {
          if (i !== idx) return v;
          if (field === 'price') {
            const p = val === '' ? '' : Math.max(0, parseFloat(val) || 0);
            return { ...v, price: p, salePrice: p };
          }
          if (field === 'stock') {
            const q = Math.max(0, parseInt(val, 10) || 0);
            return { ...v, stock: q, stockQuantity: q };
          }
          return { ...v, [field]: val };
        });
        if (field === 'stock') {
          const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
          setFormData((f) => ({ ...f, stockQuantity: String(total), stock: String(total) }));
        }
        return next;
      });
    };

    const removeShade = (idx) => {
      setVariants((prev) => {
        const next = (Array.isArray(prev) ? prev : []).filter((_, i) => i !== idx);
        const total = next.reduce((s, v) => s + (Number(v.stockQuantity ?? v.stock) || 0), 0);
        setFormData((f) => ({
          ...f,
          shade: next.map((x) => x.color || x.shade).filter(Boolean).join(', '),
          stockQuantity: next.length > 0 ? String(total) : f.stockQuantity,
          stock: next.length > 0 ? String(total) : f.stock,
        }));
        return next;
      });
    };

    return (
      <div className="p-3 bg-pink-50/50 dark:bg-pink-950/20 rounded-xl border border-pink-200 dark:border-pink-800/60 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-pink-800 dark:text-pink-300">
            <span>💄</span>
            <span>Cosmetics, Personal Care, Batch &amp; Expiry (کاسمیٹکس اور بیچ)</span>
          </div>
          <span className="text-[10px] font-semibold text-pink-700/80 dark:text-pink-300/80">
            All fields below are optional
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">
              Brand / Company (برانڈ - اختیاری)
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand || ''}
              onChange={onFieldChange}
              placeholder="e.g. Dove, Ponds, Miss Rose, Medora"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-pink-400 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">
              Shade / Tone / Color / Variant (Optional)
            </label>
            <input
              type="text"
              name="shade"
              value={formData.shade || ''}
              onChange={onFieldChange}
              placeholder="e.g. Ivory 115, Velvet Red 205, Rose / Aloe"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-pink-400 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">
              Net Weight / Volume / Pack Info (Optional)
            </label>
            <input
              type="text"
              name="volumeWeight"
              value={formData.volumeWeight || ''}
              onChange={onFieldChange}
              placeholder="e.g. 135g, 100ml, 12 pcs/card"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-pink-400 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">
              Batch / Lot # (Optional)
            </label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber || ''}
              onChange={onFieldChange}
              placeholder="e.g. B-2026-X"
              className="w-full px-2.5 py-1.5 text-xs font-mono uppercase bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-pink-400 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate ? String(formData.expiryDate).slice(0, 10) : ''}
              onChange={onFieldChange}
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-pink-400 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Optional Shade Swatch Builder */}
        <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-pink-200/80 dark:border-pink-800/50">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
              + Quick Shade Variants (Optional for Makeup / Hair Dye):
            </span>
            {COSMETICS_SHADE_PRESETS.map((sh) => (
              <button
                key={sh.name}
                type="button"
                onClick={() => addShadeVariant(sh.name, sh.defaultVol)}
                className="px-1.5 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 hover:bg-pink-50 dark:hover:bg-pink-950/40 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <span className="w-2.5 h-2.5 rounded-full border border-slate-300" style={{ backgroundColor: sh.hex }} />
                <span>+ {sh.name}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={customShadeName}
              onChange={(e) => setCustomShadeName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addShadeVariant(customShadeName);
                  setCustomShadeName('');
                }
              }}
              placeholder="Custom shade (e.g. Matte Peach 108, Golden Rose 12)"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                addShadeVariant(customShadeName);
                setCustomShadeName('');
              }}
              className="px-2.5 py-1.5 bg-pink-600 hover:bg-pink-500 text-white font-bold text-[11px] rounded-lg whitespace-nowrap"
            >
              + Add Shade
            </button>
          </div>
        </div>

        {activeShades.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {activeShades.map((v, idx) => (
              <div
                key={idx}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-pink-200 dark:border-pink-800/60 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-black text-pink-700 dark:text-pink-300 flex items-center gap-1.5 truncate">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-slate-300 flex-shrink-0"
                      style={{ backgroundColor: getSwatchHex(v.color || v.shade) }}
                    />
                    <span className="truncate">{v.color || v.shade || 'Shade'}</span>
                  </span>
                  <button type="button" onClick={() => removeShade(idx)} className="text-slate-400 hover:text-rose-500">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <div>
                    <label className="block text-[9px] text-slate-500 font-semibold">Vol / Size</label>
                    <input
                      type="text"
                      value={v.size || ''}
                      onChange={(e) => updateShadeField(idx, 'size', e.target.value)}
                      className="w-full px-1.5 py-1 text-[11px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 font-semibold">Qty</label>
                    <input
                      type="number"
                      min="0"
                      value={v.stockQuantity ?? v.stock ?? 0}
                      onChange={(e) => updateShadeField(idx, 'stock', e.target.value)}
                      className="w-full px-1.5 py-1 text-[11px] font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 font-semibold">Price Rs.</label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={v.price ?? ''}
                      onChange={(e) => updateShadeField(idx, 'price', e.target.value)}
                      className="w-full px-1.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded outline-none text-center"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 4. RESTAURANT & CAFE
  if (normType === 'RESTAURANT_CAFE' || normType === 'RESTAURANT') {
    const safeServings = Array.isArray(servingOptions) ? servingOptions : [];
    const safeAddons = Array.isArray(addons) ? addons : [];

    const addPortion = (name, priceVal) => {
      const clean = (name || '').trim();
      if (!clean) return;
      const p = parseFloat(priceVal) || Number(formData.price || formData.salePrice) || 0;
      setServingOptions((prev) => [...(Array.isArray(prev) ? prev : []), { name: clean, price: p, costPrice: Number(formData.costPrice) || 0 }]);
    };

    const addModifier = (name, priceVal) => {
      const clean = (name || '').trim();
      if (!clean) return;
      const p = parseFloat(priceVal) || 0;
      setAddons((prev) => [...(Array.isArray(prev) ? prev : []), { name: clean, price: p }]);
    };

    return (
      <div className="p-3 bg-orange-50/50 dark:bg-orange-950/20 rounded-xl border border-orange-200 dark:border-orange-800/60 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 text-xs font-bold text-orange-900 dark:text-orange-200">
            <UtensilsCrossed className="w-4 h-4 text-orange-500" />
            <span>Restaurant Portions, Modifiers/Add-ons &amp; KOT Setup</span>
          </div>

          <button
            type="button"
            onClick={() =>
              setFormData((f) => ({
                ...f,
                isAvailable: f.isAvailable === false ? true : false,
              }))
            }
            className={`px-2.5 py-1 rounded-lg text-[11px] font-black border transition flex items-center gap-1.5 ${
              formData.isAvailable !== false
                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                formData.isAvailable !== false ? 'bg-emerald-500' : 'bg-rose-500'
              }`}
            />
            <span>{formData.isAvailable !== false ? 'Available on Menu' : 'Out of Stock (Menu Off)'}</span>
          </button>
        </div>

        {/* Kitchen Station, Prep Time & Prep Note */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Kitchen KOT Station
            </label>
            <select
              name="kitchenStation"
              value={formData.kitchenStation || 'Main Kitchen'}
              onChange={onFieldChange}
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            >
              <option value="Main Kitchen">Main Kitchen</option>
              <option value="BBQ">BBQ</option>
              <option value="Fast Food">Fast Food</option>
              <option value="Beverages">Beverages</option>
              <option value="Tandoor & Desserts">Tandoor &amp; Desserts</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Prep Time (mins)
            </label>
            <input
              type="number"
              min="1"
              name="prepTimeMinutes"
              value={formData.prepTimeMinutes ?? '15'}
              onChange={onFieldChange}
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Default Kitchen Note
            </label>
            <input
              type="text"
              name="kitchenNote"
              value={formData.kitchenNote || ''}
              onChange={onFieldChange}
              placeholder="e.g. Medium spicy, less oil"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Portion / Serving Options (Half, Full, Small, Medium, Large) */}
        <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-orange-200/80 dark:border-orange-800/50">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-300">
              1. Serving / Portion Sizes &amp; Prices ({safeServings.length})
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {RESTAURANT_PORTION_PRESETS.filter(
              (p) => !safeServings.some((s) => s.name.toLowerCase() === p.toLowerCase())
            ).map((presetName) => (
              <button
                key={presetName}
                type="button"
                onClick={() => addPortion(presetName, formData.price)}
                className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/40 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300"
              >
                + {presetName}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              value={newPortionName}
              onChange={(e) => setNewPortionName(e.target.value)}
              placeholder="Portion (e.g. 1 Kg Karahi)"
              className="flex-1 min-w-[130px] px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
            <input
              type="number"
              min="0"
              value={newPortionPrice}
              onChange={(e) => setNewPortionPrice(e.target.value)}
              placeholder="Price Rs."
              className="w-24 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
            <button
              type="button"
              onClick={() => {
                addPortion(newPortionName, newPortionPrice);
                setNewPortionName('');
                setNewPortionPrice('');
              }}
              className="px-2.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-[11px] rounded-lg"
            >
              + Portion
            </button>
          </div>

          {safeServings.length > 0 && (
            <div className="space-y-1.5 pt-1">
              {safeServings.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2 p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                  <input
                    type="text"
                    value={opt.name}
                    onChange={(e) =>
                      setServingOptions((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                    }
                    className="flex-1 min-w-0 px-2 py-1 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded outline-none"
                  />
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-400 font-bold">Rs.</span>
                    <input
                      type="number"
                      min="0"
                      value={opt.price}
                      onChange={(e) =>
                        setServingOptions((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, price: parseFloat(e.target.value) || 0 } : x))
                        )
                      }
                      className="w-20 px-2 py-1 text-xs font-black text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded outline-none text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setServingOptions((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add-ons / Modifiers Builder */}
        <div className="space-y-2 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-orange-200/80 dark:border-orange-800/50">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-700 dark:text-orange-300 block">
            2. Extras / Add-ons &amp; Toppings ({safeAddons.length})
          </span>

          <div className="flex flex-wrap gap-1">
            {RESTAURANT_ADDON_PRESETS.filter(
              (a) => !safeAddons.some((s) => s.name.toLowerCase() === a.name.toLowerCase())
            ).map((presetAdd) => (
              <button
                key={presetAdd.name}
                type="button"
                onClick={() => addModifier(presetAdd.name, presetAdd.price)}
                className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/40 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300"
              >
                + {presetAdd.name} (Rs. {presetAdd.price})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="text"
              value={newAddonName}
              onChange={(e) => setNewAddonName(e.target.value)}
              placeholder="Add-on (e.g. Cheese Slice)"
              className="flex-1 min-w-[130px] px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
            />
            <input
              type="number"
              min="0"
              value={newAddonPrice}
              onChange={(e) => setNewAddonPrice(e.target.value)}
              placeholder="+Rs."
              className="w-20 px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
            <button
              type="button"
              onClick={() => {
                addModifier(newAddonName, newAddonPrice);
                setNewAddonName('');
                setNewAddonPrice('');
              }}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] rounded-lg"
            >
              + Add-on
            </button>
          </div>

          {safeAddons.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {safeAddons.map((add, idx) => (
                <div key={idx} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/70 text-xs font-bold text-orange-900 dark:text-orange-200">
                  <span>{add.name}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">+{add.price}</span>
                  <button
                    type="button"
                    onClick={() => setAddons((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 5. PHARMACY & MEDICAL STORE
  if (normType === 'PHARMACY') {
    return (
      <div className="p-3 bg-teal-50/60 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800/60 rounded-xl space-y-2.5">
        <div className="flex items-center space-x-1.5 text-teal-800 dark:text-teal-300">
          <Pill className="w-4 h-4 text-teal-500" />
          <span className="text-xs font-bold">Pharmacy Salt Formula, Batch, Expiry &amp; Box/Strip/Tab Pricing</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Generic Formula / Salt (فارمولا)
            </label>
            <input
              type="text"
              name="genericName"
              value={formData.genericName || ''}
              onChange={onFieldChange}
              placeholder="e.g. Paracetamol, Omeprazole"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Manufacturer (کمپنی)
            </label>
            <input
              type="text"
              name="manufacturer"
              value={formData.manufacturer || formData.brand || ''}
              onChange={onFieldChange}
              placeholder="e.g. GSK, Sami, Getz, Abbott"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Strength / Dose (طاقت)
            </label>
            <input
              type="text"
              name="strength"
              value={formData.strength || ''}
              onChange={onFieldChange}
              placeholder="e.g. 500mg, 120ml"
              className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Dosage / Pack Form
            </label>
            <select
              name="packType"
              value={formData.packType || 'Box'}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            >
              <option value="Box">Tablet / Capsule Box</option>
              <option value="Strip">Strip (پتہ)</option>
              <option value="Bottle">Syrup / Drops Bottle</option>
              <option value="Sachet">Sachet / Powder (ساشے)</option>
              <option value="Vial">Injection / Vial</option>
              <option value="Tube">Cream / Ointment Tube</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Batch / Lot # (بیچ نمبر)
            </label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber || ''}
              onChange={onFieldChange}
              placeholder="e.g. B-9482A"
              className="w-full px-2 py-1.5 text-xs font-mono uppercase bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Expiry Date (تنسیخ)
            </label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate ? String(formData.expiryDate).slice(0, 10) : ''}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1.5 border-t border-teal-200/60 dark:border-teal-900/40">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Strips / Box
            </label>
            <input
              type="number"
              min="1"
              name="stripsPerBox"
              value={formData.stripsPerBox ?? '10'}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Tabs / Strip
            </label>
            <input
              type="number"
              min="1"
              name="tabletsPerStrip"
              value={formData.tabletsPerStrip ?? '10'}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-teal-800 dark:text-teal-300 mb-0.5">
              Strip Rate (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="stripPrice"
              value={formData.stripPrice ?? ''}
              onChange={onFieldChange}
              placeholder="e.g. 50"
              className="w-full px-2 py-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-700 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-teal-800 dark:text-teal-300 mb-0.5">
              Loose Tab (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="loosePrice"
              value={formData.loosePrice ?? ''}
              onChange={onFieldChange}
              placeholder="e.g. 5"
              className="w-full px-2 py-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 bg-white dark:bg-slate-900 border border-teal-300 dark:border-teal-700 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Max Disc %
            </label>
            <input
              type="number"
              min="0"
              max="100"
              name="maxDiscountPercent"
              value={formData.maxDiscountPercent ?? '0'}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
        </div>
      </div>
    );
  }

  // 6. WHOLESALE & B2B DISTRIBUTION
  if (normType === 'WHOLESALE') {
    return (
      <div className="p-3 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl space-y-2.5">
        <div className="flex items-center space-x-1.5 text-amber-800 dark:text-amber-300">
          <Package className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold">Wholesale Carton Packing, Party Rates &amp; Counter MRP (تھوک و پرچون ریٹ)</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Pieces / Carton
            </label>
            <input
              type="number"
              min="1"
              name="piecesPerCarton"
              value={formData.piecesPerCarton ?? '24'}
              onChange={onFieldChange}
              placeholder="24"
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-amber-800 dark:text-amber-300 mb-0.5">
              Carton Rate (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="wholesalePrice"
              value={formData.wholesalePrice ?? ''}
              onChange={onFieldChange}
              placeholder="e.g. 24000"
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg outline-none font-black text-amber-700 dark:text-amber-300"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Pc Wholesale (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="wholesalePiecePrice"
              value={formData.wholesalePiecePrice ?? ''}
              onChange={onFieldChange}
              placeholder="e.g. 1000"
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-emerald-700 dark:text-emerald-400 mb-0.5">
              Retail MRP (Rs.)
            </label>
            <input
              type="number"
              min="0"
              step="any"
              name="retailPrice"
              value={formData.retailPrice ?? ''}
              onChange={onFieldChange}
              placeholder="e.g. 1150"
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-lg outline-none font-black text-emerald-600 dark:text-emerald-400"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              MOQ (Min Party Qty)
            </label>
            <input
              type="number"
              min="1"
              name="minOrderQty"
              value={formData.minOrderQty ?? '1'}
              onChange={onFieldChange}
              placeholder="1"
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1.5 border-t border-amber-200/60 dark:border-amber-900/40">
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Batch / Lot # (Optional)
            </label>
            <input
              type="text"
              name="batchNumber"
              value={formData.batchNumber || ''}
              onChange={onFieldChange}
              placeholder="e.g. WHL-2026-01"
              className="w-full px-2 py-1.5 text-xs font-mono uppercase bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              name="expiryDate"
              value={formData.expiryDate ? String(formData.expiryDate).slice(0, 10) : ''}
              onChange={onFieldChange}
              className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>
    );
  }

  // 7. SUPERMARKET / KIRYANA (Default)
  return (
    <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800/60 space-y-2.5">
      <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
        <span>🛒</span>
        <span>Supermarket Net Weight, Carton Packing, Batch &amp; Expiry (وزن اور ایکسپائری)</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
            Net Weight / Volume
          </label>
          <input
            type="text"
            name="volumeWeight"
            value={formData.volumeWeight || ''}
            onChange={onFieldChange}
            placeholder="e.g. 900g, 1.5L, 5kg"
            className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
            Units / Carton (Optional)
          </label>
          <input
            type="number"
            min="1"
            name="cartonSize"
            value={formData.cartonSize ?? '1'}
            onChange={onFieldChange}
            className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
            Carton Price (Rs.)
          </label>
          <input
            type="number"
            min="0"
            step="any"
            name="cartonPrice"
            value={formData.cartonPrice ?? ''}
            onChange={onFieldChange}
            placeholder="0"
            className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none font-bold"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-600 dark:text-slate-400 mb-0.5">
            Expiry Date (Optional)
          </label>
          <input
            type="date"
            name="expiryDate"
            value={formData.expiryDate ? String(formData.expiryDate).slice(0, 10) : ''}
            onChange={onFieldChange}
            className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <label className="flex items-center space-x-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            name="allowFractional"
            checked={Boolean(formData.allowFractional)}
            onChange={onFieldChange}
            className="rounded text-emerald-600 focus:ring-emerald-500"
          />
          <span>Allow fractional loose weight billing (0.25 kg, 0.5 kg, 1.5 kg)</span>
        </label>
        <input
          type="text"
          name="batchNumber"
          value={formData.batchNumber || ''}
          onChange={onFieldChange}
          placeholder="Optional Batch / Lot #"
          className="px-2.5 py-1 text-xs font-mono uppercase bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg outline-none w-40"
        />
      </div>
    </div>
  );
};

export default IndustryProductFields;
