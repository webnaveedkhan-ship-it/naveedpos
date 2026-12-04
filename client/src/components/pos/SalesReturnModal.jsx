import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { orderService } from '../../services/api';
import { formatCurrency } from '../../utils/currency';
import {
  RotateCcw,
  Search,
  CheckCircle,
  AlertCircle,
  Printer,
  Package,
  User,
  CreditCard,
  Banknote,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Check,
  X,
} from 'lucide-react';

const RETURN_REASONS = [
  'Customer Changed Mind',
  'Wrong Size / Shade Exchange',
  'Defective / Damaged Item',
  'Expired / Quality Concern',
  'Incorrect Product Delivered',
  'Customer Return (General)',
];

const SalesReturnModal = ({ isOpen, onClose, initialOrder = null, onReturnSuccess }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [itemSelections, setItemSelections] = useState({});
  const [globalReason, setGlobalReason] = useState('Customer Changed Mind');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedReturn, setCompletedReturn] = useState(null);

  // Initialize or reset when opened
  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setCompletedReturn(null);
      if (initialOrder) {
        setupOrder(initialOrder);
      } else {
        setCurrentOrder(null);
        setSearchQuery('');
        setItemSelections({});
      }
    }
  }, [isOpen, initialOrder]);

  const setupOrder = (order) => {
    setCurrentOrder(order);
    setErrorMsg('');
    // Initialize item selection states
    const selections = {};
    (order.items || []).forEach((item, idx) => {
      const alreadyReturned = Number(item.returnedQuantity || 0);
      const returnable = Math.max(0, Number(item.quantity) - alreadyReturned);
      const itemKey = item._id ? item._id.toString() : `${item.sku || idx}`;
      selections[itemKey] = {
        selected: false,
        quantity: returnable > 0 ? 1 : 0,
        returnable,
        reason: 'Customer Changed Mind',
      };
    });
    setItemSelections(selections);
  };

  const handleSearchOrder = async (e) => {
    if (e) e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setErrorMsg('Please enter a valid Receipt / Order # (e.g. NPOS-...)');
      return;
    }
    try {
      setSearching(true);
      setErrorMsg('');
      const res = await orderService.getOrderById(query);
      if (res.data?.success && res.data.order) {
        setupOrder(res.data.order);
      } else {
        setErrorMsg(`Receipt "${query}" not found in this store.`);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || `Receipt "${query}" not found.`);
    } finally {
      setSearching(false);
    }
  };

  const toggleItemSelect = (itemKey) => {
    setItemSelections((prev) => {
      const cur = prev[itemKey];
      if (!cur || cur.returnable <= 0) return prev;
      return {
        ...prev,
        [itemKey]: {
          ...cur,
          selected: !cur.selected,
          quantity: !cur.selected ? (cur.quantity > 0 ? cur.quantity : 1) : cur.quantity,
        },
      };
    });
  };

  const updateQuantity = (itemKey, delta, max) => {
    setItemSelections((prev) => {
      const cur = prev[itemKey];
      if (!cur) return prev;
      const newQty = Math.max(1, Math.min(max, (cur.quantity || 1) + delta));
      return {
        ...prev,
        [itemKey]: {
          ...cur,
          quantity: newQty,
          selected: true, // auto select if adjusting qty
        },
      };
    });
  };

  // Calculate refund totals
  const { totalRefundAmount, selectedItemCount, selectedItemsList } = (() => {
    if (!currentOrder || !currentOrder.items) {
      return { totalRefundAmount: 0, selectedItemCount: 0, selectedItemsList: [] };
    }
    let total = 0;
    let count = 0;
    const list = [];

    currentOrder.items.forEach((item, idx) => {
      const itemKey = item._id ? item._id.toString() : `${item.sku || idx}`;
      const sel = itemSelections[itemKey];
      if (sel && sel.selected && sel.quantity > 0) {
        const itemSubtotal = Math.round(Number(item.price) * sel.quantity * 100) / 100;
        total += itemSubtotal;
        count += sel.quantity;
        list.push({
          orderItemId: item._id,
          productId: item.product,
          title: item.title,
          sku: item.sku,
          price: item.price,
          costPrice: item.costPrice || 0,
          quantity: sel.quantity,
          size: item.size || '',
          color: item.color || '',
          shade: item.shade || '',
          reason: sel.reason || globalReason,
        });
      }
    });

    return {
      totalRefundAmount: Math.round(total * 100) / 100,
      selectedItemCount: count,
      selectedItemsList: list,
    };
  })();

  const isKhataSale =
    currentOrder &&
    (currentOrder.paymentMethod === 'KHATA' ||
      (currentOrder.paymentMethod === 'SPLIT' && Number(currentOrder.paymentDetails?.khataAmount || 0) > 0));

  const handleSubmitReturn = async () => {
    if (selectedItemsList.length === 0) {
      setErrorMsg('Please select at least one item to return.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg('');

      const targetIdentifier = currentOrder.orderNumber || currentOrder._id;
      const payload = {
        orderId: currentOrder._id,
        orderNumber: currentOrder.orderNumber,
        items: selectedItemsList,
        notes: notes.trim(),
        reason: globalReason,
      };

      const res = await orderService.processReturn(targetIdentifier, payload);

      if (res.data?.success) {
        const returnData = res.data.salesReturn;
        setCompletedReturn({
          ...returnData,
          storeName: currentOrder.tenantName || 'NaveedPOS Store',
          order: currentOrder,
          customerKhata: res.data.customerKhata,
          message: res.data.message,
        });

        if (onReturnSuccess) {
          onReturnSuccess({
            salesReturn: returnData,
            order: res.data.order || currentOrder,
            customerKhata: res.data.customerKhata,
          });
        }

        // Dispatch system-wide events to trigger live updates in POS, Orders, Khata, and Dashboard
        window.dispatchEvent(new CustomEvent('sales-returned', { detail: res.data }));
        window.dispatchEvent(new CustomEvent('inventory-updated'));
        window.dispatchEvent(new CustomEvent('order-updated'));
        if (isKhataSale) {
          window.dispatchEvent(new CustomEvent('khata-updated'));
        }
      } else {
        setErrorMsg(res.data?.message || 'Failed to process return.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to process return. Please check items and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintSlip = () => {
    window.print();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={completedReturn ? 'Return Confirmation Slip' : 'Universal Sales Return & Restock'}
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* VIEW 1: COMPLETED RETURN SLIP */}
        {completedReturn ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-black text-emerald-900 dark:text-emerald-200">
                  Return Processed Successfully!
                </h4>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  {completedReturn.message || 'Inventory stock has been restored under your store catalog.'}
                </p>
              </div>
            </div>

            {/* Printable Thermal Return Slip */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl p-4 bg-white dark:bg-slate-900 font-mono text-xs space-y-3 print:p-0 print:border-none">
              <div className="text-center border-b border-dashed border-slate-300 dark:border-slate-700 pb-3">
                <h3 className="font-black text-sm uppercase text-slate-900 dark:text-white">
                  {completedReturn.storeName}
                </h3>
                <div className="text-[11px] text-slate-500 mt-0.5">SALES RETURN &amp; CREDIT SLIP</div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Return #: <span className="font-bold text-slate-800 dark:text-slate-200">{completedReturn.returnNumber}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Orig Order #: <span className="font-bold text-slate-800 dark:text-slate-200">{completedReturn.orderNumber}</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Date: {new Date(completedReturn.createdAt || Date.now()).toLocaleString()}
                </div>
              </div>

              {/* Customer & Refund Method Details */}
              <div className="text-[11px] space-y-1 border-b border-dashed border-slate-300 dark:border-slate-700 pb-2 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-bold">{completedReturn.customer?.name || 'Walk-in'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Refund Method:</span>
                  <span className="font-bold text-brand-600 dark:text-brand-400">
                    {completedReturn.refundMethod === 'KHATA_CREDIT'
                      ? 'Udhar Khata Credited'
                      : completedReturn.refundMethod}
                  </span>
                </div>
                {completedReturn.refundMethod === 'KHATA_CREDIT' && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                    <span>New Khata Balance:</span>
                    <span>Rs. {Number(completedReturn.khataBalanceAfter || 0).toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Items Table */}
              <div className="space-y-2 border-b border-dashed border-slate-300 dark:border-slate-700 pb-3">
                <div className="text-[10px] font-bold uppercase text-slate-400 flex justify-between">
                  <span>Item &amp; Spec</span>
                  <span>Qty × Price = Total</span>
                </div>
                {(completedReturn.items || []).map((it, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs text-slate-800 dark:text-slate-200">
                    <div>
                      <div className="font-bold">{it.title}</div>
                      {(it.size || it.color || it.shade) && (
                        <div className="text-[10px] text-slate-500">
                          {[it.size ? `Size: ${it.size}` : '', it.color || it.shade ? `Spec: ${it.color || it.shade}` : '']
                            .filter(Boolean)
                            .join(' • ')}
                        </div>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0 ml-2 font-bold">
                      {it.quantity} × {formatCurrency(it.price)} = {formatCurrency(it.subtotal)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Refunded */}
              <div className="flex justify-between items-center text-sm font-black pt-1">
                <span>TOTAL REFUNDED:</span>
                <span className="text-brand-600 dark:text-brand-400">
                  {formatCurrency(completedReturn.totalRefundAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handlePrintSlip()}
                className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition flex items-center space-x-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Return Slip</span>
              </button>
              <button
                type="button"
                onClick={() => onClose && onClose()}
                className="w-full sm:w-auto min-h-[44px] justify-center px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* VIEW 2: RETURN SELECTION & PROCESSING */
          <div className="space-y-4">
            {/* Search/Receipt Bar (if not preloaded) */}
            {!initialOrder && (
              <form onSubmit={handleSearchOrder} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Scan or enter Receipt # (e.g. NPOS-...)"
                    className="w-full pl-9 pr-3 py-2 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="px-4 py-2 min-h-[44px] sm:min-h-[38px] bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1 flex-shrink-0 disabled:opacity-50"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{searching ? 'Finding...' : 'Find Sale'}</span>
                </button>
              </form>
            )}

            {errorMsg && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs font-bold text-red-600 dark:text-red-300 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {currentOrder ? (
              <div className="space-y-4">
                {/* Order Summary Header */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">
                      Invoice: {currentOrder.orderNumber}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {new Date(currentOrder.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700">
                    <div>
                      Customer: <span className="font-bold">{currentOrder.customer?.name || 'Walk-in'}</span>
                      {currentOrder.customer?.phone && <span className="ml-1 text-slate-400 font-mono">({currentOrder.customer.phone})</span>}
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>Paid via:</span>
                      <span className="font-black px-1.5 py-0.5 rounded text-[10px] uppercase bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                        {currentOrder.paymentMethod}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white ml-1">
                        {formatCurrency(currentOrder.grandTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Items Selection Table */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>Select Items Being Returned:</span>
                    <span className="text-[11px] text-slate-400">
                      Check box and adjust return quantities
                    </span>
                  </div>

                  <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                    {(currentOrder.items || []).map((item, idx) => {
                      const itemKey = item._id ? item._id.toString() : `${item.sku || idx}`;
                      const sel = itemSelections[itemKey] || { selected: false, quantity: 1, returnable: item.quantity };
                      const alreadyReturned = Number(item.returnedQuantity || 0);
                      const returnable = Math.max(0, Number(item.quantity) - alreadyReturned);
                      const isReturnable = returnable > 0;

                      return (
                        <div
                          key={itemKey}
                          className={`p-3 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 ${
                            sel.selected
                              ? 'bg-amber-50/60 dark:bg-amber-950/20'
                              : 'bg-white dark:bg-slate-900'
                          } ${!isReturnable ? 'opacity-40 bg-slate-50 dark:bg-slate-950' : ''}`}
                        >
                          {/* Checkbox & Details */}
                          <div className="flex items-start sm:items-center space-x-3 flex-1 min-w-0">
                            <input
                              type="checkbox"
                              disabled={!isReturnable}
                              checked={sel.selected}
                              onChange={() => toggleItemSelect(itemKey)}
                              className="w-4 h-4 mt-1 sm:mt-0 rounded text-brand-600 focus:ring-brand-500 border-slate-300 dark:border-slate-700 cursor-pointer flex-shrink-0"
                            />
                            <div className="min-w-0 truncate">
                              <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5 sm:gap-2">
                                <span className="font-mono">{item.sku}</span>
                                <span>•</span>
                                <span>Unit: {formatCurrency(item.price)}</span>
                                {(item.size || item.variant?.size || item.color || item.variant?.color || item.shade) && (
                                  <>
                                    <span>•</span>
                                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                      {[
                                        item.size || item.variant?.size ? `Size: ${item.size || item.variant?.size}` : '',
                                        item.color || item.variant?.color || item.shade ? `Color: ${item.color || item.variant?.color || item.shade}` : '',
                                      ]
                                        .filter(Boolean)
                                        .join(' • ')}
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                Sold: {item.quantity} | Returned: {alreadyReturned} | Returnable: {returnable}
                              </div>
                            </div>
                          </div>

                          {/* Quantity Controls & Subtotal */}
                          {isReturnable ? (
                            <div className="flex items-center justify-between sm:justify-end space-x-3 flex-shrink-0 w-full sm:w-auto pt-2 sm:pt-0 border-t border-slate-100 dark:border-slate-800 sm:border-0">
                              <div className="flex items-center space-x-1 border border-slate-300 dark:border-slate-700 rounded-lg p-0.5 bg-white dark:bg-slate-800">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(itemKey, -1, returnable)}
                                  className="w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition"
                                >
                                  -
                                </button>
                                <span className="w-8 text-center text-xs font-black text-slate-900 dark:text-white">
                                  {sel.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(itemKey, 1, returnable)}
                                  className="w-7 h-7 sm:w-6 sm:h-6 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition"
                                >
                                  +
                                </button>
                              </div>
                              <div className="w-24 sm:w-20 text-right font-black text-xs text-slate-900 dark:text-white">
                                {formatCurrency(Number(item.price) * (sel.quantity || 1))}
                              </div>
                            </div>
                          ) : (
                            <div className="text-right sm:text-right pt-1 sm:pt-0">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">
                                Fully Returned
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Return Reason & Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Reason for Return *
                    </label>
                    <select
                      value={globalReason}
                      onChange={(e) => setGlobalReason(e.target.value)}
                      className="w-full px-3 py-2 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500"
                    >
                      {RETURN_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Additional Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. exchanged for smaller size"
                      className="w-full px-3 py-2 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>

                {/* Refund & Khata Live Impact Card */}
                <div className="p-3.5 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Total Refund ({selectedItemCount} items selected):
                    </span>
                    <span className="text-base font-black text-brand-600 dark:text-brand-400">
                      {formatCurrency(totalRefundAmount)}
                    </span>
                  </div>

                  {isKhataSale ? (
                    <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-700 dark:text-amber-300 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold">
                        <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <span>Udhar (Khata) Balance Credit</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        This sale was on Khata. The refund amount of{' '}
                        <strong>{formatCurrency(totalRefundAmount)}</strong> will be credited directly to{' '}
                        <strong>{currentOrder.customer?.name}</strong>'s running Khata ledger, reducing their total debt.
                      </p>
                    </div>
                  ) : (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
                      <div className="flex items-center space-x-1.5 font-bold">
                        <Banknote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>Cash / Sale Refund Deduction</span>
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        Cash refund of <strong>{formatCurrency(totalRefundAmount)}</strong> will be deducted from Today's Sales and Net Profit figures automatically.
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => onClose && onClose()}
                    className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={submitting || selectedItemCount === 0}
                    onClick={() => handleSubmitReturn()}
                    className="w-full sm:w-auto min-h-[44px] justify-center px-5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition flex items-center space-x-1.5 disabled:opacity-50 active:scale-95"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{submitting ? 'Restoring & Refunding...' : `Process Return (${formatCurrency(totalRefundAmount)})`}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400">
                <Package className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
                <p className="text-xs font-semibold">Enter a Receipt / Order Number above to begin returning items.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default SalesReturnModal;
