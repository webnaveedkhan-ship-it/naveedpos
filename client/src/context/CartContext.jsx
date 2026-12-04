import React, { createContext, useContext, useState, useMemo } from 'react';
import { consumeNextDailyToken, peekNextDailyToken } from '../utils/dailyToken';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [taxRate, setTaxRate] = useState(0); // Zero sales tax / GST rule
  const [discountType, setDiscountType] = useState('percentage'); // 'percentage' or 'fixed'
  const [discountValue, setDiscountValue] = useState(0);
  const [priceTier, setPriceTierState] = useState('WHOLESALE'); // 'WHOLESALE' | 'RETAIL'
  const [cartAlert, setCartAlert] = useState(null);
  // Restaurant & Cafe Cart Order Metadata
  const [restaurantOrderType, setRestaurantOrderType] = useState('DINE_IN'); // 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY'
  const [restaurantTableNumber, setRestaurantTableNumber] = useState('Table 1');
  const [restaurantOrderNote, setRestaurantOrderNote] = useState('');
  const [activeDailyToken, setActiveDailyToken] = useState('');

  const ensureCartToken = (tenantId) => {
    if (activeDailyToken) return activeDailyToken;
    const tok = consumeNextDailyToken(tenantId);
    setActiveDailyToken(tok);
    return tok;
  };

  const getCartTokenPreview = (tenantId) => activeDailyToken || peekNextDailyToken(tenantId);

  // Recalculate price for an item when priceTier changes
  const recalculateItemPrice = (item, targetTier) => {
    const isCarton = item.pricingMode === 'carton' || item.soldUnitType === 'Carton';
    const piecesPerCarton = Number(item.piecesPerCarton || item.cartonSize || 1);
    const fallbackBasePrice = Number(item.basePrice || item.price || 0);

    let newUnitPrice = item.unitPrice;

    if (targetTier === 'RETAIL') {
      if (isCarton) {
        if (Number(item.retailCartonPrice) > 0) {
          newUnitPrice = Number(item.retailCartonPrice);
        } else if (Number(item.retailPrice) > 0) {
          newUnitPrice = Number(item.retailPrice) * piecesPerCarton;
        } else if (Number(item.cartonPrice) > 0) {
          newUnitPrice = Number(item.cartonPrice);
        } else {
          newUnitPrice = fallbackBasePrice * piecesPerCarton;
        }
      } else {
        // Single piece / loose item
        if (Number(item.retailPrice) > 0) {
          newUnitPrice = Number(item.retailPrice);
        } else {
          newUnitPrice = fallbackBasePrice;
        }
      }
    } else {
      // WHOLESALE tier
      if (isCarton) {
        if (Number(item.wholesalePrice) > 0) {
          newUnitPrice = Number(item.wholesalePrice);
        } else if (Number(item.cartonPrice) > 0) {
          newUnitPrice = Number(item.cartonPrice);
        } else {
          newUnitPrice = fallbackBasePrice * piecesPerCarton;
        }
      } else {
        // Single piece / loose item
        if (Number(item.wholesalePiecePrice) > 0) {
          newUnitPrice = Number(item.wholesalePiecePrice);
        } else if (Number(item.wholesalePrice) > 0 && piecesPerCarton > 0) {
          newUnitPrice = Math.round((Number(item.wholesalePrice) / piecesPerCarton) * 100) / 100;
        } else {
          newUnitPrice = fallbackBasePrice;
        }
      }
    }

    return {
      ...item,
      pricingTier: targetTier,
      unitPrice: newUnitPrice,
      subtotal: Number((item.quantity * newUnitPrice).toFixed(2)),
    };
  };

  const setPriceTier = (newTier) => {
    setPriceTierState(newTier);
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        const hasTierPricing =
          Number(item.wholesalePrice) > 0 ||
          Number(item.retailPrice) > 0 ||
          Number(item.wholesalePiecePrice) > 0 ||
          Number(item.retailCartonPrice) > 0 ||
          item.soldUnitType === 'Carton' ||
          item.pricingMode === 'carton' ||
          Number(item.piecesPerCarton) > 1;

        if (hasTierPricing) {
          return recalculateItemPrice(item, newTier);
        }
        return item;
      })
    );
  };

  const togglePriceTier = () => {
    const nextTier = priceTier === 'WHOLESALE' ? 'RETAIL' : 'WHOLESALE';
    setPriceTier(nextTier);
  };

  const showAlert = (message, type = 'error') => {
    setCartAlert({ message, type });
    setTimeout(() => {
      setCartAlert(null);
    }, 3500);
  };

  // Add product to cart with strict Stock Guard, Multi-Unit & Variant Support
  const addToCart = (product, quantityToAdd = 1, pricingMode = 'unit', selectedVariant = null, extraDetails = {}) => {
    if (!product) return false;

    if (product.isAvailable === false) {
      showAlert(`"${product?.title || 'Item'}" is currently marked Out of Stock!`, 'error');
      return false;
    }

    const variantStock = selectedVariant && selectedVariant.stockQuantity !== undefined
      ? Number(selectedVariant.stockQuantity)
      : Number(product.stockQuantity);

    if (variantStock <= 0) {
      showAlert(`"${product?.title || 'Item'}" is currently out of stock!`, 'error');
      return false;
    }

    const isCarton = pricingMode === 'carton' && Number(product.cartonPrice) > 0;
    const addonsCost = Array.isArray(extraDetails?.addons)
      ? extraDetails.addons.reduce((sum, a) => sum + (Number(a.price) || 0), 0)
      : 0;
    const variantSalePrice =
      selectedVariant?.price ?? selectedVariant?.salePrice ?? product.price;
    const servingPrice = extraDetails?.servingOptionPrice !== undefined
      ? Number(extraDetails.servingOptionPrice)
      : Number(variantSalePrice);
    const customUnitPrice = extraDetails?.customUnitPrice !== undefined
      ? Number(extraDetails.customUnitPrice)
      : (servingPrice + addonsCost);
    const basePrice = customUnitPrice;
    const effectiveUnitPrice = isCarton ? Number(product.cartonPrice) : basePrice;
    const parsedQty = parseFloat(quantityToAdd) || 1;
    const unitMultiplier = Number(extraDetails?.unitMultiplier || 1);

    const variantParts = [];
    if (extraDetails?.soldUnitType && extraDetails.soldUnitType !== 'Box') variantParts.push(`${extraDetails.soldUnitType}`);
    if (selectedVariant?.size) variantParts.push(`Size: ${selectedVariant.size}`);
    if (selectedVariant?.color) variantParts.push(`Color: ${selectedVariant.color}`);
    if (extraDetails?.servingOption) variantParts.push(`${extraDetails.servingOption}`);
    if (Array.isArray(extraDetails?.addons) && extraDetails.addons.length > 0) {
      variantParts.push(`+${extraDetails.addons.map((a) => a?.name || a).join(', ')}`);
    }
    const variantLabel = variantParts.join(' • ');

    const effectiveTitle = variantLabel ? `${product.title} (${variantLabel})` : product.title;
    const effectiveSku = selectedVariant?.sku || product.sku;

    let effectiveId = product._id;
    if (extraDetails?.soldUnitType) {
      effectiveId = `${product._id}_${extraDetails.soldUnitType}`;
    } else if (selectedVariant) {
      effectiveId = `${product._id}_${selectedVariant.size || ''}_${selectedVariant.color || ''}`;
    } else if (extraDetails?.servingOption || extraDetails?.addons?.length || extraDetails?.kitchenNote) {
      const addonKey = Array.isArray(extraDetails?.addons) ? extraDetails.addons.map((a) => a?.name || a).join('-') : '';
      effectiveId = `${product._id}_${extraDetails.servingOption || ''}_${addonKey}_${extraDetails.kitchenNote || ''}`;
    }

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.product === effectiveId && item.pricingMode === pricingMode
      );

      if (existingIndex > -1) {
        const currentQty = prevItems[existingIndex].quantity;
        const newQty = Math.round((currentQty + parsedQty) * 100) / 100;

        // Stock Guard check
        const totalStockUnitsRequired = isCarton
          ? newQty * (Number(product.cartonSize) || 1)
          : newQty * unitMultiplier;

        if (totalStockUnitsRequired > variantStock) {
          showAlert(
            `Stock Limit Reached: Cannot add more than ${variantStock} units of "${effectiveTitle}".`,
            'error'
          );
          return prevItems;
        }

        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          subtotal: Number((newQty * effectiveUnitPrice).toFixed(2)),
        };
        return updated;
      } else {
        const totalStockUnitsRequired = isCarton
          ? parsedQty * (Number(product.cartonSize) || 1)
          : parsedQty * unitMultiplier;

        if (totalStockUnitsRequired > variantStock) {
          showAlert(
            `Stock Limit: Only ${variantStock} available for "${effectiveTitle}".`,
            'error'
          );
          return prevItems;
        }

        return [
          ...prevItems,
          {
            product: effectiveId,
            originalProductId: product._id,
            title: effectiveTitle,
            sku: effectiveSku,
            price: basePrice,
            costPrice: Number(selectedVariant?.costPrice || product.costPrice || 0),
            unitPrice: effectiveUnitPrice,
            stockQuantity: variantStock,
            unitType: product.unitType || 'piece',
            allowFractional: Boolean(product.allowFractional),
            cartonSize: Number(product.cartonSize) || 1,
            cartonPrice: Number(product.cartonPrice) || 0,
            pricingMode: isCarton ? 'carton' : 'unit',
            variant: selectedVariant,
            servingOption: extraDetails?.servingOption || '',
            addons: Array.isArray(extraDetails?.addons) ? extraDetails.addons : [],
            kitchenNote: extraDetails?.kitchenNote || '',
            kitchenStation: product.kitchenStation || 'Main Kitchen',
            soldUnitType: extraDetails?.soldUnitType || 'Box',
            unitMultiplier,
            stripsPerBox: Number(extraDetails?.stripsPerBox || product.stripsPerBox || 1),
            tabletsPerStrip: Number(extraDetails?.tabletsPerStrip || product.tabletsPerStrip || 1),
            piecesPerCarton: Number(extraDetails?.piecesPerCarton || product.piecesPerCarton || product.cartonSize || 1),
            wholesalePrice: Number(extraDetails?.wholesalePrice !== undefined ? extraDetails.wholesalePrice : (product.wholesalePrice || 0)),
            retailPrice: Number(extraDetails?.retailPrice !== undefined ? extraDetails.retailPrice : (product.retailPrice || 0)),
            wholesalePiecePrice: Number(extraDetails?.wholesalePiecePrice !== undefined ? extraDetails.wholesalePiecePrice : (product.wholesalePiecePrice || 0)),
            retailCartonPrice: Number(extraDetails?.retailCartonPrice !== undefined ? extraDetails.retailCartonPrice : (product.retailCartonPrice || 0)),
            basePrice: Number(product.price || product.salePrice || basePrice || 0),
            businessType: product.businessType || '',
            pricingTier: extraDetails?.pricingTier || priceTier || 'WHOLESALE',
            maxDiscountPercent: Number(extraDetails?.maxDiscountPercent !== undefined ? extraDetails.maxDiscountPercent : (product.maxDiscountPercent || 0)),
            genericName: product.genericName || product.formulaName || '',
            strength: product.strength || '',
            batchNumber: product.batchNumber || '',
            expiryDate: product.expiryDate || null,
            quantity: parsedQty,
            subtotal: Number((parsedQty * effectiveUnitPrice).toFixed(2)),
          },
        ];
      }
    });

    return true;
  };

  // Update item quantity directly (handles fractional decimals like 0.25, 0.5, 1.75 kg)
  const updateQuantity = (productId, newQuantity, mode = null) => {
    const qty = parseFloat(newQuantity);
    if (isNaN(qty) || qty <= 0) {
      removeFromCart(productId, mode);
      return;
    }

    setCartItems((prevItems) => {
      return prevItems.map((item) => {
        const matches = mode ? item.product === productId && item.pricingMode === mode : item.product === productId;
        if (matches) {
          const isCarton = item.pricingMode === 'carton';
          const unitsNeeded = isCarton ? qty * (item.cartonSize || 1) : qty;

          if (unitsNeeded > item.stockQuantity) {
            showAlert(
              `Stock Guard: Only ${item.stockQuantity} units available for "${item.title}".`,
              'error'
            );
            const maxQty = isCarton ? Math.floor(item.stockQuantity / (item.cartonSize || 1)) : item.stockQuantity;
            return {
              ...item,
              quantity: maxQty,
              subtotal: Number((maxQty * item.unitPrice).toFixed(2)),
            };
          }

          const roundedQty = Math.round(qty * 1000) / 1000;
          return {
            ...item,
            quantity: roundedQty,
            subtotal: Number((roundedQty * item.unitPrice).toFixed(2)),
          };
        }
        return item;
      });
    });
  };

  // Increment item (handles step: e.g. +0.25 for loose kg, or +1 for pieces)
  const incrementItem = (productId, step = null, mode = null) => {
    const item = cartItems.find((i) => (mode ? i.product === productId && i.pricingMode === mode : i.product === productId));
    if (item) {
      const actualStep = step !== null ? step : (item.allowFractional ? 0.25 : 1);
      const newQty = Math.round((item.quantity + actualStep) * 1000) / 1000;
      updateQuantity(productId, newQty, item.pricingMode);
    }
  };

  // Decrement item
  const decrementItem = (productId, step = null, mode = null) => {
    const item = cartItems.find((i) => (mode ? i.product === productId && i.pricingMode === mode : i.product === productId));
    if (item) {
      const actualStep = step !== null ? step : (item.allowFractional ? 0.25 : 1);
      const newQty = Math.round((item.quantity - actualStep) * 1000) / 1000;
      if (newQty <= 0) {
        removeFromCart(productId, item.pricingMode);
      } else {
        updateQuantity(productId, newQty, item.pricingMode);
      }
    }
  };

  // Toggle item pricing mode between Single Piece/Unit and Carton
  const togglePricingMode = (productId) => {
    setCartItems((prevItems) => {
      return prevItems.map((item) => {
        if (item.product === productId && item.cartonPrice > 0) {
          const nextMode = item.pricingMode === 'carton' ? 'unit' : 'carton';
          const nextPrice = nextMode === 'carton' ? item.cartonPrice : item.price;
          return {
            ...item,
            pricingMode: nextMode,
            unitPrice: nextPrice,
            subtotal: Number((item.quantity * nextPrice).toFixed(2)),
          };
        }
        return item;
      });
    });
  };

  // Remove single item
  const removeFromCart = (productId, mode = null) => {
    setCartItems((prev) =>
      prev.filter((item) => {
        if (mode) {
          return !(item.product === productId && item.pricingMode === mode);
        }
        return item.product !== productId;
      })
    );
  };

  // Clear entire cart
  const clearCart = () => {
    setCartItems([]);
    setDiscountValue(0);
    setRestaurantOrderNote('');
    setActiveDailyToken('');
  };

  // Max allowed discount percentage across items in cart (Pharmacy price regulation guardrail)
  const maxAllowedDiscount = useMemo(() => {
    const caps = cartItems
      .map((i) => (i.maxDiscountPercent !== undefined && Number(i.maxDiscountPercent) > 0 ? Number(i.maxDiscountPercent) : null))
      .filter((v) => v !== null);
    return caps.length > 0 ? Math.min(...caps) : null;
  }, [cartItems]);

  const setGuardedDiscountValue = (val) => {
    const num = Math.max(0, Number(val));
    if (discountType === 'percentage' && maxAllowedDiscount !== null && num > maxAllowedDiscount) {
      showAlert(`Discount capped at max ${maxAllowedDiscount}% due to price regulation margins.`, 'error');
      setDiscountValue(maxAllowedDiscount);
      return;
    }
    setDiscountValue(num);
  };

  // Live Cart Calculations (Zero Sales Tax / GST: Grand Total = Subtotal - Discount)
  const { subtotal, taxAmount, discountAmount, grandTotal, totalItemCount } = useMemo(() => {
    const rawSubtotal = cartItems.reduce((acc, item) => acc + item.subtotal, 0);

    let calculatedDiscount = 0;
    if (discountType === 'percentage') {
      calculatedDiscount = (rawSubtotal * (Number(discountValue) || 0)) / 100;
    } else {
      calculatedDiscount = Number(discountValue) || 0;
    }
    calculatedDiscount = Math.min(rawSubtotal, Math.max(0, calculatedDiscount));

    const finalTotal = Math.max(0, rawSubtotal - calculatedDiscount);
    const count = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    return {
      subtotal: Number(rawSubtotal.toFixed(2)),
      taxAmount: 0,
      taxRate: 0,
      discountAmount: Number(calculatedDiscount.toFixed(2)),
      grandTotal: Number(finalTotal.toFixed(2)),
      totalItemCount: count,
    };
  }, [cartItems, discountType, discountValue]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        incrementItem,
        decrementItem,
        togglePricingMode,
        clearCart,
        priceTier,
        setPriceTier,
        togglePriceTier,
        subtotal,
        taxRate,
        setTaxRate,
        taxAmount,
        discountType,
        setDiscountType,
        discountValue,
        setDiscountValue: setGuardedDiscountValue,
        maxAllowedDiscount,
        discountAmount,
        grandTotal,
        totalItemCount,
        cartAlert,
        showAlert,
        restaurantOrderType,
        setRestaurantOrderType,
        restaurantTableNumber,
        setRestaurantTableNumber,
        restaurantOrderNote,
        setRestaurantOrderNote,
        activeDailyToken,
        setActiveDailyToken,
        ensureCartToken,
        getCartTokenPreview,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
