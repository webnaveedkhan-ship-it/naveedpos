/**
 * IndexedDB Offline Database for NaveedPOS
 * Manages local catalog caching, optimistic stock deduction, and persistent sync queues.
 */

const DB_NAME = 'NaveedPOS_OfflineDB';
const DB_VERSION = 1;

let dbPromise = null;

export const openOfflineDB = () => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported in this environment'));
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 1. Products Catalog Store
      if (!db.objectStoreNames.contains('products')) {
        const productStore = db.createObjectStore('products', { keyPath: '_id' });
        productStore.createIndex('tenantId', 'tenantId', { unique: false });
        productStore.createIndex('barcode', 'barcode', { unique: false });
        productStore.createIndex('sku', 'sku', { unique: false });
        productStore.createIndex('businessType', 'businessType', { unique: false });
      }

      // 2. Khata Customers Store
      if (!db.objectStoreNames.contains('customers')) {
        const customerStore = db.createObjectStore('customers', { keyPath: '_id' });
        customerStore.createIndex('tenantId', 'tenantId', { unique: false });
        customerStore.createIndex('phone', 'phone', { unique: false });
      }

      // 3. Pending Offline Orders Queue
      if (!db.objectStoreNames.contains('pendingOrders')) {
        const orderStore = db.createObjectStore('pendingOrders', { keyPath: 'clientTxnId' });
        orderStore.createIndex('tenantId', 'tenantId', { unique: false });
        orderStore.createIndex('status', 'status', { unique: false });
        orderStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // 4. Pending Offline Khata Transactions Queue
      if (!db.objectStoreNames.contains('pendingKhata')) {
        const khataStore = db.createObjectStore('pendingKhata', { keyPath: 'clientTxnId' });
        khataStore.createIndex('tenantId', 'tenantId', { unique: false });
        khataStore.createIndex('status', 'status', { unique: false });
        khataStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // 5. Metadata Store
      if (!db.objectStoreNames.contains('meta')) {
        db.createObjectStore('meta', { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      console.error('IndexedDB open failed:', request.error);
      reject(request.error);
    };
  });

  return dbPromise;
};

// ============================================================================
// 1. PRODUCT CATALOG CACHE
// ============================================================================

export const cacheProducts = async (tenantId, products = []) => {
  if (!tenantId || !Array.isArray(products) || products.length === 0) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['products', 'meta'], 'readwrite');
    const store = tx.objectStore('products');
    const meta = tx.objectStore('meta');

    for (const p of products) {
      if (!p || !p._id) continue;
      const normalized = {
        ...p,
        tenantId: String(tenantId),
        _id: String(p._id),
        barcode: String(p.barcode || p.sku || '').trim(),
        sku: String(p.sku || p.barcode || '').trim(),
        title: String(p.title || p.name || '').trim(),
        cachedAt: Date.now(),
      };
      store.put(normalized);
    }

    meta.put({
      key: `products_last_cached_${tenantId}`,
      timestamp: Date.now(),
      count: products.length,
    });

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('cacheProducts warning:', err);
  }
};

export const getCachedProducts = async (tenantId, businessType = null) => {
  if (!tenantId) return [];
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['products'], 'readonly');
    const store = tx.objectStore('products');
    const index = store.index('tenantId');

    const request = index.getAll(IDBKeyRange.only(String(tenantId)));

    return new Promise((resolve) => {
      request.onsuccess = () => {
        let list = request.result || [];
        if (businessType && businessType !== 'ALL') {
          const bType = businessType.toUpperCase();
          list = list.filter((p) => (p.businessType || '').toUpperCase() === bType);
        }
        resolve(list);
      };
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn('getCachedProducts warning:', err);
    return [];
  }
};

/**
 * Optimistically deducts stock from cached products when an order is completed offline
 */
export const deductCachedStock = async (tenantId, items = []) => {
  if (!tenantId || !Array.isArray(items) || items.length === 0) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['products'], 'readwrite');
    const store = tx.objectStore('products');

    for (const item of items) {
      const prodId = String(item.product || item.originalProductId || item._id || '');
      if (!prodId) continue;

      const getReq = store.get(prodId);
      getReq.onsuccess = () => {
        const prod = getReq.result;
        if (prod) {
          const mult = Number(item.unitMultiplier || 1);
          const deductUnits = Number(item.quantity || 1) * mult;
          const current = Number(prod.stock !== undefined ? prod.stock : prod.stockQuantity || 0);
          const nextStock = Math.max(0, Math.round((current - deductUnits) * 10000) / 10000);
          prod.stock = nextStock;
          prod.stockQuantity = nextStock;
          store.put(prod);
        }
      };
    }
  } catch (err) {
    console.warn('deductCachedStock warning:', err);
  }
};

// ============================================================================
// 2. KHATA CUSTOMER CACHE
// ============================================================================

export const cacheCustomers = async (tenantId, customers = []) => {
  if (!tenantId || !Array.isArray(customers) || customers.length === 0) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['customers', 'meta'], 'readwrite');
    const store = tx.objectStore('customers');
    const meta = tx.objectStore('meta');

    for (const c of customers) {
      if (!c || !c._id) continue;
      store.put({
        ...c,
        tenantId: String(tenantId),
        _id: String(c._id),
        cachedAt: Date.now(),
      });
    }

    meta.put({
      key: `customers_last_cached_${tenantId}`,
      timestamp: Date.now(),
      count: customers.length,
    });

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('cacheCustomers warning:', err);
  }
};

export const getCachedCustomers = async (tenantId) => {
  if (!tenantId) return [];
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['customers'], 'readonly');
    const store = tx.objectStore('customers');
    const index = store.index('tenantId');

    const request = index.getAll(IDBKeyRange.only(String(tenantId)));

    return new Promise((resolve) => {
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn('getCachedCustomers warning:', err);
    return [];
  }
};

// ============================================================================
// 3. PENDING ORDERS QUEUE
// ============================================================================

export const queueOfflineOrder = async (tenantId, orderPayload) => {
  if (!tenantId || !orderPayload) return null;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingOrders'], 'readwrite');
    const store = tx.objectStore('pendingOrders');

    const clientTxnId =
      orderPayload.clientTxnId ||
      `off_ord_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const queuedRecord = {
      clientTxnId,
      tenantId: String(tenantId),
      businessType: orderPayload.businessType || 'GENERAL_STORE',
      orderPayload: {
        ...orderPayload,
        clientTxnId,
        isOfflineSync: true,
        offlineCreatedAt: new Date().toISOString(),
      },
      status: 'pending', // 'pending' | 'syncing' | 'synced' | 'failed'
      error: null,
      createdAt: Date.now(),
      retryCount: 0,
    };

    store.put(queuedRecord);

    await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    // Also deduct local cached stock optimistically
    if (Array.isArray(orderPayload.items)) {
      await deductCachedStock(tenantId, orderPayload.items);
    }

    // Trigger cross-component sync count update
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: { tenantId } }));
    }

    return queuedRecord;
  } catch (err) {
    console.error('queueOfflineOrder error:', err);
    return null;
  }
};

export const getPendingOrders = async (tenantId) => {
  if (!tenantId) return [];
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingOrders'], 'readonly');
    const store = tx.objectStore('pendingOrders');
    const index = store.index('tenantId');

    const request = index.getAll(IDBKeyRange.only(String(tenantId)));

    return new Promise((resolve) => {
      request.onsuccess = () => {
        const all = request.result || [];
        resolve(all.filter((item) => item.status === 'pending' || item.status === 'failed'));
      };
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn('getPendingOrders error:', err);
    return [];
  }
};

export const markOrderSynced = async (clientTxnId) => {
  if (!clientTxnId) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingOrders'], 'readwrite');
    const store = tx.objectStore('pendingOrders');

    // Remove or mark synced
    store.delete(clientTxnId);

    return new Promise((resolve) => {
      tx.oncomplete = () => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: { clientTxnId } }));
        }
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn('markOrderSynced error:', err);
  }
};

export const markOrderFailed = async (clientTxnId, errorMsg) => {
  if (!clientTxnId) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingOrders'], 'readwrite');
    const store = tx.objectStore('pendingOrders');

    const getReq = store.get(clientTxnId);
    getReq.onsuccess = () => {
      const record = getReq.result;
      if (record) {
        record.status = 'failed';
        record.error = errorMsg || 'Sync failed';
        record.retryCount = (record.retryCount || 0) + 1;
        store.put(record);
      }
    };

    return new Promise((resolve) => {
      tx.oncomplete = () => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: { clientTxnId } }));
        }
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn('markOrderFailed error:', err);
  }
};

// ============================================================================
// 4. PENDING KHATA TRANSACTIONS QUEUE
// ============================================================================

export const queueOfflineKhata = async (tenantId, customerId, payload) => {
  if (!tenantId || !customerId || !payload) return null;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingKhata'], 'readwrite');
    const store = tx.objectStore('pendingKhata');

    const clientTxnId =
      payload.clientTxnId ||
      `off_kht_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const queuedRecord = {
      clientTxnId,
      tenantId: String(tenantId),
      customerId: String(customerId),
      payload: {
        ...payload,
        clientTxnId,
        offlineCreatedAt: new Date().toISOString(),
      },
      status: 'pending',
      error: null,
      createdAt: Date.now(),
      retryCount: 0,
    };

    store.put(queuedRecord);

    await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: { tenantId } }));
    }

    return queuedRecord;
  } catch (err) {
    console.error('queueOfflineKhata error:', err);
    return null;
  }
};

export const getPendingKhata = async (tenantId) => {
  if (!tenantId) return [];
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingKhata'], 'readonly');
    const store = tx.objectStore('pendingKhata');
    const index = store.index('tenantId');

    const request = index.getAll(IDBKeyRange.only(String(tenantId)));

    return new Promise((resolve) => {
      request.onsuccess = () => {
        const all = request.result || [];
        resolve(all.filter((item) => item.status === 'pending' || item.status === 'failed'));
      };
      request.onerror = () => resolve([]);
    });
  } catch (err) {
    console.warn('getPendingKhata error:', err);
    return [];
  }
};

export const markKhataSynced = async (clientTxnId) => {
  if (!clientTxnId) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['pendingKhata'], 'readwrite');
    const store = tx.objectStore('pendingKhata');

    store.delete(clientTxnId);

    return new Promise((resolve) => {
      tx.oncomplete = () => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('offline-queue-changed', { detail: { clientTxnId } }));
        }
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn('markKhataSynced error:', err);
  }
};

// ============================================================================
// 5. TOTAL PENDING COUNT & QUEUE AUDIT
// ============================================================================

export const getPendingCount = async (tenantId) => {
  if (!tenantId) return 0;
  try {
    const [orders, khata] = await Promise.all([
      getPendingOrders(tenantId),
      getPendingKhata(tenantId),
    ]);
    return (orders.length || 0) + (khata.length || 0);
  } catch (err) {
    console.warn('getPendingCount error:', err);
    return 0;
  }
};

// ============================================================================
// 6. DASHBOARD ANALYTICS & TODAY SALES OFFLINE ENGINE
// ============================================================================

export const cacheDashboardMetrics = async (tenantId, period = 'today', data = {}) => {
  if (!tenantId || !data) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['meta'], 'readwrite');
    const store = tx.objectStore('meta');
    store.put({
      key: `dashboard_${tenantId}_${period}`,
      data,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.warn('cacheDashboardMetrics warning:', err);
  }
};

export const getOfflineDashboardMetrics = async (tenantId, period = 'today') => {
  if (!tenantId) return null;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['meta'], 'readonly');
    const store = tx.objectStore('meta');
    const req = store.get(`dashboard_${tenantId}_${period}`);

    const baseMetrics = await new Promise((resolve) => {
      req.onsuccess = () => resolve(req.result?.data || null);
      req.onerror = () => resolve(null);
    });

    // Read all pending offline orders from IndexedDB
    const pending = await getPendingOrders(tenantId);

    // Calculate time bounds for active period
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEnd = todayStart + 86400000;

    const applicable = pending.filter((item) => {
      const orderTime =
        item.createdAt ||
        (item.orderPayload?.createdAt ? new Date(item.orderPayload.createdAt).getTime() : Date.now());
      if (period === 'today') {
        return orderTime >= todayStart && orderTime < todayEnd;
      }
      return true;
    });

    // Aggregate offline order figures
    let offlineSales = 0;
    let offlineUnits = 0;
    let offlineOrdersCount = applicable.length;
    let offlineCash = 0;
    let offlineUdhar = 0;
    let offlineProfit = 0;

    const offlineRecent = [];

    for (const item of applicable) {
      const p = item.orderPayload || {};
      const total = Number(p.grandTotal ?? p.totalAmount ?? p.total ?? 0);
      offlineSales += total;

      const items = Array.isArray(p.items) ? p.items : [];
      let itemsCount = 0;
      for (const it of items) {
        const qty = Number(it.quantity || it.qty || 1);
        itemsCount += qty;
        offlineUnits += qty;
        const price = Number(it.price || it.salePrice || 0);
        const cost = Number(it.costPrice || it.wholesalePrice || price * 0.7);
        offlineProfit += (price - cost) * qty;
      }

      const method = (p.paymentMethod || 'CASH').toUpperCase();
      if (method === 'CASH') {
        offlineCash += total;
      } else if (method === 'KHATA') {
        offlineUdhar += total;
      } else if (method === 'SPLIT') {
        const cashPart = Number(p.paymentDetails?.splitCashNum || p.paymentDetails?.cashAmount || 0);
        offlineCash += cashPart;
        offlineUdhar += Math.max(0, total - cashPart);
      } else {
        offlineCash += total;
      }

      offlineRecent.push({
        _id: item.clientTxnId,
        orderNumber: p.orderNumber || `NPOS-OFF-${item.clientTxnId.slice(-6)}`,
        createdAt: p.createdAt || new Date(item.createdAt).toISOString(),
        customerName: p.customer?.name || 'Walk-in Customer',
        customerPhone: p.customer?.phone || '',
        paymentMethod: p.paymentMethod || 'CASH',
        itemsCount: itemsCount || 1,
        subtotal: p.subtotal || total,
        discountAmount: p.discountAmount || 0,
        grandTotal: total,
        totalAmount: total,
        netProfit: Math.round(offlineProfit),
        status: 'completed',
        isOffline: true,
      });
    }

    // Hourly velocity timeseries merger
    const hourlyMap = {};
    for (const item of applicable) {
      const p = item.orderPayload || {};
      const d = new Date(p.createdAt || item.createdAt || Date.now());
      const hourStr = `${String(d.getHours()).padStart(2, '0')}:00`;
      if (!hourlyMap[hourStr]) {
        hourlyMap[hourStr] = { time: hourStr, label: hourStr, revenue: 0, sales: 0, profit: 0, orders: 0 };
      }
      const total = Number(p.grandTotal ?? p.totalAmount ?? 0);
      hourlyMap[hourStr].revenue += total;
      hourlyMap[hourStr].sales += total;
      hourlyMap[hourStr].profit += Math.round(total * 0.3);
      hourlyMap[hourStr].orders += 1;
    }

    const baseTimeseries = Array.isArray(baseMetrics?.timeseries) ? [...baseMetrics.timeseries] : [];
    const mergedTimeseries = baseTimeseries.map((slot) => {
      const key = slot.time || slot.label;
      if (hourlyMap[key]) {
        const hData = hourlyMap[key];
        return {
          ...slot,
          revenue: Number(slot.revenue || slot.sales || 0) + hData.revenue,
          sales: Number(slot.sales || slot.revenue || 0) + hData.sales,
          profit: Number(slot.profit || 0) + hData.profit,
          orders: Number(slot.orders || 0) + hData.orders,
        };
      }
      return slot;
    });

    Object.keys(hourlyMap).forEach((h) => {
      if (!mergedTimeseries.some((s) => (s.time || s.label) === h)) {
        mergedTimeseries.push(hourlyMap[h]);
      }
    });
    mergedTimeseries.sort((a, b) => (a.time || a.label || '').localeCompare(b.time || b.label || ''));

    // Top selling products merger
    const productSalesMap = {};
    for (const item of applicable) {
      const p = item.orderPayload || {};
      for (const it of p.items || []) {
        const pid = it.productId || it.product || it.title || it.name;
        if (!pid) continue;
        if (!productSalesMap[pid]) {
          productSalesMap[pid] = {
            _id: pid,
            productId: pid,
            title: it.title || it.name,
            quantity: 0,
            revenue: 0,
            image: it.image || it.imageUrl,
            category: it.category || '',
          };
        }
        const qty = Number(it.quantity || it.qty || 1);
        const price = Number(it.price || it.salePrice || 0);
        productSalesMap[pid].quantity += qty;
        productSalesMap[pid].revenue += price * qty;
      }
    }

    const baseTopSelling = Array.isArray(baseMetrics?.topSellingProducts) ? [...baseMetrics.topSellingProducts] : [];
    const mergedTopSelling = baseTopSelling.map((tp) => {
      const key = tp._id || tp.productId || tp.title;
      if (productSalesMap[key]) {
        const offProd = productSalesMap[key];
        delete productSalesMap[key];
        return {
          ...tp,
          quantity: Number(tp.quantity || 0) + offProd.quantity,
          revenue: Number(tp.revenue || 0) + offProd.revenue,
        };
      }
      return tp;
    });
    Object.values(productSalesMap).forEach((offProd) => {
      mergedTopSelling.push(offProd);
    });
    mergedTopSelling.sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0));

    if (!baseMetrics) {
      // Build full local dashboard metrics when no prior online cache exists
      const periodLabel = period === 'this_week' ? 'This Week' : period === 'this_month' ? 'This Month' : 'Today';
      const profitMargin = offlineSales > 0 ? Math.round((offlineProfit / offlineSales) * 100) : 0;
      const avgOrder = offlineOrdersCount > 0 ? Math.round(offlineSales / offlineOrdersCount) : 0;

      const summaryObj = {
        totalRevenue: offlineSales,
        totalSales: offlineSales,
        todayRevenue: offlineSales,
        todaySales: offlineSales,
        todayUnitsSold: offlineUnits,
        todayOrdersCount: offlineOrdersCount,
        totalOrders: offlineOrdersCount,
        cashSales: offlineCash,
        cashCollected: offlineCash,
        udharGiven: offlineUdhar,
        totalUdhar: offlineUdhar,
        marketUdhar: offlineUdhar,
        totalMarketDebt: offlineUdhar,
        netProfit: Math.round(offlineProfit),
        totalExpenses: 0,
        profitMargin,
        profitMarginPercent: profitMargin,
        averageOrderValue: avgOrder,
        lowStockCount: 0,
        revenueGrowthPercent: 0,
      };

      return {
        success: true,
        summary: summaryObj,
        stats: summaryObj,
        recentOrders: offlineRecent,
        timeseries: mergedTimeseries,
        topSellingProducts: mergedTopSelling,
        periodLabel,
        isOfflineMode: true,
      };
    }

    // Merge offline sales on top of cached server metrics
    const baseSummary = baseMetrics.summary || baseMetrics.stats || {};
    const mergedRevenue = Number(baseSummary.totalRevenue ?? baseSummary.totalSales ?? baseSummary.todayRevenue ?? 0) + offlineSales;
    const mergedOrdersCount = Number(baseSummary.totalOrders ?? baseSummary.todayOrdersCount ?? 0) + offlineOrdersCount;
    const mergedUnits = Number(baseSummary.todayUnitsSold ?? 0) + offlineUnits;
    const mergedCash = Number(baseSummary.cashSales ?? baseSummary.cashCollected ?? 0) + offlineCash;
    const mergedUdhar = Number(baseSummary.udharGiven ?? baseSummary.totalUdhar ?? baseSummary.marketUdhar ?? 0) + offlineUdhar;
    const mergedProfit = Number(baseSummary.netProfit ?? 0) + Math.round(offlineProfit);

    const mergedSummary = {
      ...baseSummary,
      totalRevenue: mergedRevenue,
      totalSales: mergedRevenue,
      todayRevenue: mergedRevenue,
      todaySales: mergedRevenue,
      todayUnitsSold: mergedUnits,
      todayOrdersCount: mergedOrdersCount,
      totalOrders: mergedOrdersCount,
      cashSales: mergedCash,
      cashCollected: mergedCash,
      udharGiven: mergedUdhar,
      totalUdhar: mergedUdhar,
      marketUdhar: mergedUdhar,
      netProfit: mergedProfit,
      profitMargin: mergedRevenue > 0 ? Math.round((mergedProfit / mergedRevenue) * 100) : (baseSummary.profitMargin ?? 0),
      averageOrderValue: mergedOrdersCount > 0 ? Math.round(mergedRevenue / mergedOrdersCount) : 0,
    };

    // Prepend offline orders into recent orders list
    const baseRecent = Array.isArray(baseMetrics.recentOrders) ? baseMetrics.recentOrders : [];
    const mergedRecent = [
      ...offlineRecent,
      ...baseRecent.filter((bo) => !offlineRecent.some((oo) => oo._id === bo._id || oo.orderNumber === bo.orderNumber)),
    ].slice(0, 15);

    return {
      ...baseMetrics,
      success: true,
      summary: mergedSummary,
      stats: mergedSummary,
      recentOrders: mergedRecent,
      timeseries: mergedTimeseries.length > 0 ? mergedTimeseries : baseMetrics.timeseries,
      topSellingProducts: mergedTopSelling.length > 0 ? mergedTopSelling : baseMetrics.topSellingProducts,
      isOfflineMode: true,
    };
  } catch (err) {
    console.error('getOfflineDashboardMetrics error:', err);
    return null;
  }
};

// ============================================================================
// 7. ORDERS / SALES HISTORY OFFLINE CACHE & MERGER
// ============================================================================

export const cacheOrders = async (tenantId, orders = [], total = 0) => {
  if (!tenantId || !Array.isArray(orders)) return;
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['meta'], 'readwrite');
    const store = tx.objectStore('meta');
    store.put({
      key: `orders_${tenantId}`,
      orders,
      total: total || orders.length,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.warn('cacheOrders warning:', err);
  }
};

export const getOfflineOrders = async (tenantId, params = {}) => {
  if (!tenantId) return { success: true, orders: [], total: 0, totalPages: 1 };
  try {
    const db = await openOfflineDB();
    const tx = db.transaction(['meta'], 'readonly');
    const store = tx.objectStore('meta');
    const req = store.get(`orders_${tenantId}`);

    const cachedData = await new Promise((resolve) => {
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });

    const pending = await getPendingOrders(tenantId);
    const offlineFormatted = pending.map((item) => {
      const p = item.orderPayload || {};
      const itemsCount = (p.items || []).reduce((s, it) => s + (Number(it.quantity || it.qty) || 1), 0);
      const total = Number(p.grandTotal ?? p.totalAmount ?? p.total ?? 0);
      return {
        _id: item.clientTxnId,
        orderNumber: p.orderNumber || `NPOS-OFF-${item.clientTxnId.slice(-6)}`,
        createdAt: p.createdAt || new Date(item.createdAt).toISOString(),
        customer: p.customer || { name: 'Walk-in Customer' },
        customerName: p.customer?.name || 'Walk-in Customer',
        customerPhone: p.customer?.phone || '',
        paymentMethod: (p.paymentMethod || 'CASH').toLowerCase(),
        paymentDetails: p.paymentDetails || {},
        items: p.items || [],
        itemsCount: itemsCount || 1,
        subtotal: p.subtotal || total,
        discountAmount: p.discountAmount || 0,
        grandTotal: total,
        totalAmount: total,
        netProfit: Math.round(total * 0.3),
        profitMargin: 30,
        status: 'completed',
        isOffline: true,
        isOfflineSync: true,
      };
    });

    const baseOrders = Array.isArray(cachedData?.orders) ? cachedData.orders : [];
    // Prepend offline orders, omitting any already present
    let merged = [
      ...offlineFormatted,
      ...baseOrders.filter((bo) => !offlineFormatted.some((oo) => oo._id === bo._id || oo.orderNumber === bo.orderNumber)),
    ];

    // Apply search filter
    if (params.search) {
      const q = String(params.search).toLowerCase();
      merged = merged.filter(
        (o) =>
          (o.orderNumber || '').toLowerCase().includes(q) ||
          (o.customerName || '').toLowerCase().includes(q) ||
          (o.customerPhone || '').includes(q)
      );
    }

    // Apply payment method filter
    if (params.paymentMethod && params.paymentMethod !== 'all') {
      const pFilter = String(params.paymentMethod).toLowerCase();
      merged = merged.filter((o) => (o.paymentMethod || '').toLowerCase() === pFilter);
    }

    const limit = Number(params.limit) || 15;
    const page = Number(params.page) || 1;
    const totalCount = merged.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const paginated = merged.slice((page - 1) * limit, page * limit);

    return {
      success: true,
      orders: paginated,
      total: totalCount,
      totalPages,
      page,
      isOfflineMode: true,
    };
  } catch (err) {
    console.error('getOfflineOrders error:', err);
    return { success: true, orders: [], total: 0, totalPages: 1 };
  }
};
