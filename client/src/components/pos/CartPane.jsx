import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { formatCurrency, CURRENCY_SYMBOL } from '../../utils/currency';
import {
  Trash2,
  Plus,
  Minus,
  AlertCircle,
  Tag,
  Percent,
  ArrowRight,
  ShoppingBag,
  Printer,
  UtensilsCrossed,
} from 'lucide-react';

const RESTAURANT_TABLES = ['T-1', 'T-2', 'T-3', 'T-4', 'T-5', 'T-6', 'T-7', 'T-8'];

const CartPane = ({ onOpenPayment, onOpenQuickAdd, onOpenKotPreview }) => {
  const {
    cartItems,
    incrementItem,
    decrementItem,
    updateQuantity,
    togglePricingMode,
    removeFromCart,
    clearCart,
    subtotal,
    discountType,
    setDiscountType,
    discountValue,
    setDiscountValue,
    discountAmount,
    grandTotal,
    totalItemCount,
    cartAlert,
    restaurantOrderType,
    setRestaurantOrderType,
    restaurantTableNumber,
    setRestaurantTableNumber,
    restaurantOrderNote,
    setRestaurantOrderNote,
    getCartTokenPreview,
  } = useCart();

  const [showDiscountInput, setShowDiscountInput] = useState(false);
  const { user, businessType: authBusinessType } = useAuth();
  const tenantId = user?.tenantId || user?._id || localStorage.getItem('naveedpos_tenant_id') || 'default_store';
  const activeBusinessType = (
    user?.businessType ||
    user?.tenant?.businessType ||
    authBusinessType ||
    localStorage.getItem('naveedpos_business_type') ||
    'GENERAL_STORE'
  ).toUpperCase();

  const isPharmacy = activeBusinessType === 'PHARMACY';
  const isWholesale = activeBusinessType === 'WHOLESALE';
  const isRestaurant =
    activeBusinessType === 'RESTAURANT_CAFE' ||
    activeBusinessType === 'RESTAURANT' ||
    activeBusinessType === 'CAFE';

  return (
    <div className="w-full lg:w-96 xl:w-[420px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col h-full shadow-lg z-10">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <ShoppingBag className="w-5 h-5 text-brand-600" />
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
            {isRestaurant ? 'Kitchen & Counter Order' : 'Current Order'}
          </h3>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {totalItemCount} {totalItemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isRestaurant && (
            <span
              className="text-[11px] font-black font-mono px-2 py-0.5 rounded-lg bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-700"
              title="Auto-incrementing daily order token"
            >
              Token {getCartTokenPreview(tenantId)}
            </span>
          )}
          {cartItems.length > 0 && (
            <button
              onClick={() => clearCart()}
              className="text-xs font-semibold text-red-500 hover:text-red-700 dark:hover:text-red-400 hover:underline transition"
            >
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {/* Restaurant Order Type & Table Selector Bar (Strictly RESTAURANT_CAFE only) */}
      {isRestaurant && (
        <div className="px-4 py-2.5 bg-orange-50/60 dark:bg-orange-950/20 border-b border-orange-200/80 dark:border-orange-900/50 space-y-2">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'DINE_IN', label: '🍽️ Dine-In' },
              { id: 'TAKEAWAY', label: '🥡 Takeaway' },
              { id: 'DELIVERY', label: '🛵 Delivery' },
            ].map((mode) => {
              const active = restaurantOrderType === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setRestaurantOrderType(mode.id)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition ${
                    active
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {restaurantOrderType === 'DINE_IN' && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                {RESTAURANT_TABLES.map((tbl) => (
                  <button
                    key={tbl}
                    type="button"
                    onClick={() => setRestaurantTableNumber(tbl)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap transition ${
                      restaurantTableNumber === tbl
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {tbl}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={restaurantTableNumber}
                  onChange={(e) => setRestaurantTableNumber(e.target.value)}
                  placeholder="Table # (e.g. Table 4)"
                  className="px-2.5 py-1 text-[11px] font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={restaurantOrderNote}
                  onChange={(e) => setRestaurantOrderNote(e.target.value)}
                  placeholder="Order KOT note..."
                  className="px-2.5 py-1 text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {restaurantOrderType !== 'DINE_IN' && (
            <input
              type="text"
              value={restaurantOrderNote}
              onChange={(e) => setRestaurantOrderNote(e.target.value)}
              placeholder={
                restaurantOrderType === 'DELIVERY'
                  ? 'Delivery address / Rider note...'
                  : 'Takeaway packing / KOT note...'
              }
              className="w-full px-2.5 py-1 text-[11px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none text-slate-900 dark:text-white"
            />
          )}
        </div>
      )}

      {/* Stock Guard Alert Banner */}
      {cartAlert && (
        <div className="mx-4 mt-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-start space-x-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in slide-in-from-top-1">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="font-medium leading-snug">{cartAlert.message}</span>
        </div>
      )}

      {/* Scrollable Cart Items List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {cartItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
            <ShoppingBag className="w-12 h-12 stroke-1 text-slate-300 dark:text-slate-700 mb-2" />
            <p className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
              Your cart is empty
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-[200px] mb-3">
              Tap products from catalog or scan barcodes to begin sale
            </p>
            {onOpenQuickAdd && (
              <button
                type="button"
                onClick={() => onOpenQuickAdd && onOpenQuickAdd()}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl shadow-md transition active:scale-95 flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add New Product</span>
              </button>
            )}
          </div>
        ) : (
          (cartItems || []).map((item) => {
            const isCarton = item.pricingMode === 'carton';
            const unitLabel = isCarton ? `carton (${item.cartonSize || 1} pcs)` : (item.unitType || 'piece');
            const stepVal = item.allowFractional ? 0.25 : 1;

            return (
              <div
                key={`${item.product}-${item.pricingMode}`}
                className="p-3 bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col space-y-2 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <h5 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                      {item.title}
                    </h5>
                    <div className="flex items-center space-x-1.5 flex-wrap text-[10px] font-mono text-slate-400 mt-0.5">
                      <span>{item.sku}</span>
                      <span>•</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {formatCurrency(item.unitPrice || item.price)} / {unitLabel}
                      </span>
                    </div>

                    {/* Pharmacy Generic, Strength, Batch, Expiry & Sold Unit (Strictly PHARMACY only) */}
                    {(isPharmacy || item.businessType === 'PHARMACY') &&
                      (item.genericName ||
                        item.formulaName ||
                        item.strength ||
                        item.batchNumber ||
                        item.expiryDate ||
                        ['Box', 'Strip', 'Tablet', 'Loose'].includes(item.soldUnitType)) && (
                        <div className="mt-1 space-y-0.5 text-[10px]">
                          <div className="flex items-center gap-1 flex-wrap">
                            {item.soldUnitType && ['Box', 'Strip', 'Tablet', 'Loose'].includes(item.soldUnitType) && (
                              <span className="font-extrabold px-1.5 py-0.5 rounded-md bg-teal-500/20 text-teal-800 dark:text-teal-200 border border-teal-500/40">
                                Unit: {item.soldUnitType}
                              </span>
                            )}
                            {(item.genericName || item.formulaName || item.strength) && (
                              <span className="text-teal-600 dark:text-teal-300 font-semibold line-clamp-1">
                                💊 {[item.genericName || item.formulaName, item.strength].filter(Boolean).join(' • ')}
                              </span>
                            )}
                          </div>
                          {(item.batchNumber || item.expiryDate) && (
                            <div className="flex items-center gap-1 font-mono text-slate-500 dark:text-slate-400">
                              {item.batchNumber && <span>B#: {item.batchNumber}</span>}
                              {item.batchNumber && item.expiryDate && <span>•</span>}
                              {item.expiryDate && (
                                <span>Exp: {new Date(item.expiryDate).toLocaleDateString('en-GB', { month: '2-digit', year: 'numeric' })}</span>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                    {/* Wholesale Packaging & Pricing Tier Badge (Strictly WHOLESALE only) */}
                    {isWholesale &&
                      (Number(item.piecesPerCarton) > 1 || item.soldUnitType === 'Carton' || item.pricingTier) && (
                        <div className="mt-1 flex items-center gap-1 flex-wrap text-[10px]">
                          <span className="font-extrabold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/40">
                            {item.soldUnitType === 'Carton' ? `📦 Carton (${item.piecesPerCarton || 1} pcs)` : '🏷️ Piece'}
                          </span>
                          {item.pricingTier && (
                            <span className="font-bold px-1.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              {item.pricingTier === 'WHOLESALE' ? 'Party Wholesale Rate' : 'Retail MRP'}
                            </span>
                          )}
                        </div>
                      )}

                    {/* Restaurant Serving, Addons & Kitchen Note (Strictly RESTAURANT_CAFE only) */}
                    {(isRestaurant || item.businessType === 'RESTAURANT_CAFE') &&
                      (item.servingOption || (item.addons && item.addons.length > 0) || item.kitchenNote) && (
                      <div className="mt-1 space-y-0.5">
                        <div className="flex flex-wrap gap-1 items-center">
                          {item.servingOption && (
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-900 dark:text-amber-200 border border-amber-500/30">
                              {item.servingOption}
                            </span>
                          )}
                          {Array.isArray(item.addons) && item.addons.map((add, idx) => (
                            <span key={idx} className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/25">
                              +{add.name}
                            </span>
                          ))}
                        </div>
                        {item.kitchenNote && (
                          <div className="text-[11px] text-slate-700 dark:text-slate-300 italic font-medium">
                            Note: {item.kitchenNote}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {formatCurrency(item.subtotal)}
                    </div>
                  </div>
                </div>

                {/* Carton / Single Piece Pricing Switcher (if carton price configured) */}
                {item.cartonPrice > 0 && (
                  <div className="flex items-center space-x-1 pt-0.5">
                    <button
                      type="button"
                      onClick={() => togglePricingMode(item.product)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                        isCarton
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300'
                      }`}
                    >
                      Carton ({formatCurrency(item.cartonPrice)})
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePricingMode(item.product)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                        !isCarton
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300'
                      }`}
                    >
                      Single ({formatCurrency(item.price)})
                    </button>
                  </div>
                )}

                {/* Loose Weight Quick Add Chips (for fractional items like kg / grams) */}
                {item.allowFractional && (
                  <div className="flex items-center space-x-1 pt-0.5">
                    <span className="text-[10px] text-slate-400 font-medium">Add:</span>
                    {[
                      { label: '+250g', val: 0.25 },
                      { label: '+500g', val: 0.5 },
                      { label: '+1kg', val: 1.0 },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => incrementItem(item.product, chip.val, item.pricingMode)}
                        className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-emerald-100 transition"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Quantity Stepper & Remove */}
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center space-x-1 bg-white dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
                    <button
                      onClick={() => decrementItem(item.product, stepVal, item.pricingMode)}
                      className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 transition"
                      title="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <input
                      type="number"
                      step="any"
                      min="0.01"
                      max={item.stockQuantity}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.product, e.target.value, item.pricingMode)}
                      className="w-14 text-center font-bold text-xs bg-transparent text-slate-800 dark:text-slate-100 outline-none"
                    />

                    <button
                      onClick={() => incrementItem(item.product, stepVal, item.pricingMode)}
                      className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 transition"
                      title="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-400">
                      Stock: {item.stockQuantity} {item.unitType || 'pcs'}
                    </span>
                    <button
                      onClick={() => removeFromCart(item.product, item.pricingMode)}
                      className="p-1.5 text-slate-400 hover:text-red-500 transition rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cart Summary & Checkout Pane */}
      <div className="p-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 space-y-3">
        {/* Subtotal */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
          <span>Subtotal</span>
          <span className="font-bold text-slate-900 dark:text-white">
            {formatCurrency(subtotal)}
          </span>
        </div>

        {/* Discount section */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <button
              onClick={() => setShowDiscountInput(!showDiscountInput)}
              className="flex items-center text-brand-600 dark:text-brand-400 hover:underline font-semibold"
            >
              <Tag className="w-3.5 h-3.5 mr-1" />
              <span>Discount</span>
              {discountAmount > 0 && (
                <span className="ml-1 text-[10px] text-slate-500">
                  ({discountType === 'percentage' ? `${discountValue}%` : `${CURRENCY_SYMBOL} ${discountValue}`})
                </span>
              )}
            </button>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              {discountAmount > 0 ? `-${formatCurrency(discountAmount)}` : `${CURRENCY_SYMBOL} 0`}
            </span>
          </div>

          {showDiscountInput && (
            <div className="mt-2 p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 text-xs">
                <button
                  type="button"
                  onClick={() => setDiscountType('percentage')}
                  className={`px-2 py-1 flex items-center ${
                    discountType === 'percentage'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                  }`}
                >
                  <Percent className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setDiscountType('fixed')}
                  className={`px-2.5 py-1 flex items-center text-[10px] font-bold ${
                    discountType === 'fixed'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600'
                  }`}
                >
                  Rs.
                </button>
              </div>

              <input
                type="number"
                min="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(Math.max(0, Number(e.target.value)))}
                placeholder="Discount value"
                className="w-full px-2 py-1 text-xs border border-slate-200 dark:border-slate-700 rounded-lg bg-transparent text-slate-900 dark:text-white outline-none"
              />
            </div>
          )}
        </div>

        {/* Grand Total */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-baseline justify-between">
          <span className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Total Due
          </span>
          <span className="text-2xl font-black text-brand-600 dark:text-brand-400">
            {formatCurrency(grandTotal)}
          </span>
        </div>

        {/* Checkout / Pay & Restaurant KOT Buttons */}
        <div className={isRestaurant && onOpenKotPreview ? 'grid grid-cols-5 gap-2' : ''}>
          {isRestaurant && onOpenKotPreview && (
            <button
              type="button"
              disabled={cartItems.length === 0}
              onClick={() => onOpenKotPreview && onOpenKotPreview()}
              className="col-span-2 py-3.5 px-3 bg-orange-600 hover:bg-orange-700 active:bg-orange-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-center space-x-1.5 transition"
              title="Preview & Print Kitchen Order Ticket (KOT)"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>KOT</span>
              <Printer className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            disabled={cartItems.length === 0}
            onClick={() => onOpenPayment && onOpenPayment()}
            className={`${
              isRestaurant && onOpenKotPreview ? 'col-span-3' : 'w-full'
            } py-3.5 px-4 bg-brand-600 hover:bg-brand-700 active:bg-brand-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm rounded-2xl shadow-md shadow-brand-500/25 flex items-center justify-center space-x-2 transition`}
          >
            <span>Pay {formatCurrency(grandTotal)}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartPane;
