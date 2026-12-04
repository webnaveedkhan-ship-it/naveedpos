/**
 * Offline Dashboard Analytics & Today Sales Calculation Verification
 * Verifies that when a store is offline and completes sales,
 * the dashboard metrics and sales history dynamically recalculate Today Sales,
 * Orders Count, Units Sold, Cash Collected, and Udhar Given.
 */

const assert = require('assert');

function simulateOfflineDashboardCalculation({ baseMetrics, pendingOrders, period = 'today' }) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const todayEnd = todayStart + 86400000;

  const applicable = pendingOrders.filter((item) => {
    const orderTime =
      item.createdAt ||
      (item.orderPayload?.createdAt ? new Date(item.orderPayload.createdAt).getTime() : Date.now());
    if (period === 'today') {
      return orderTime >= todayStart && orderTime < todayEnd;
    }
    return true;
  });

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

  const baseSummary = baseMetrics?.summary || baseMetrics?.stats || {};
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

  const baseRecent = Array.isArray(baseMetrics?.recentOrders) ? baseMetrics.recentOrders : [];
  const mergedRecent = [
    ...offlineRecent,
    ...baseRecent.filter((bo) => !offlineRecent.some((oo) => oo._id === bo._id || oo.orderNumber === bo.orderNumber)),
  ].slice(0, 15);

  return {
    success: true,
    summary: mergedSummary,
    stats: mergedSummary,
    recentOrders: mergedRecent,
    isOfflineMode: true,
  };
}

async function runTest() {
  console.log('=== Running Offline Dashboard & Today Sales Verification ===');

  const baseMetrics = {
    success: true,
    summary: {
      totalRevenue: 25000,
      totalSales: 25000,
      todayRevenue: 25000,
      todaySales: 25000,
      todayUnitsSold: 10,
      todayOrdersCount: 5,
      totalOrders: 5,
      cashSales: 20000,
      cashCollected: 20000,
      udharGiven: 5000,
      netProfit: 7500,
    },
    recentOrders: [
      { _id: 'ord_online_1', orderNumber: 'NPOS-261130-1001', grandTotal: 5000, paymentMethod: 'CASH' },
    ],
  };

  const pendingOrders = [
    {
      clientTxnId: 'off_ord_1',
      createdAt: Date.now() - 60000, // 1 min ago
      orderPayload: {
        orderNumber: 'NPOS-OFF-000001',
        grandTotal: 3500,
        totalAmount: 3500,
        paymentMethod: 'CASH',
        items: [
          { productId: 'p1', title: 'Cooking Oil 5L', price: 2500, costPrice: 2000, quantity: 1 },
          { productId: 'p2', title: 'Sugar 1kg', price: 1000, costPrice: 800, quantity: 1 },
        ],
      },
    },
    {
      clientTxnId: 'off_ord_2',
      createdAt: Date.now() - 30000, // 30 sec ago
      orderPayload: {
        orderNumber: 'NPOS-OFF-000002',
        grandTotal: 1500,
        totalAmount: 1500,
        paymentMethod: 'KHATA',
        items: [
          { productId: 'p3', title: 'Chai Tea Pack', price: 1500, costPrice: 1200, quantity: 1 },
        ],
      },
    },
  ];

  const calculated = simulateOfflineDashboardCalculation({ baseMetrics, pendingOrders, period: 'today' });

  console.log('Calculated Today Sales:', calculated.summary.todaySales);
  console.log('Calculated Total Orders:', calculated.summary.totalOrders);
  console.log('Calculated Cash Collected:', calculated.summary.cashCollected);
  console.log('Calculated Udhar Given:', calculated.summary.udharGiven);

  assert.strictEqual(calculated.summary.todaySales, 30000, 'Today sales should be 25,000 + 3,500 + 1,500 = 30,000');
  assert.strictEqual(calculated.summary.totalRevenue, 30000, 'Total revenue should be 30,000');
  assert.strictEqual(calculated.summary.totalOrders, 7, 'Total orders count should increase from 5 to 7');
  assert.strictEqual(calculated.summary.cashCollected, 23500, 'Cash collected should increase from 20,000 to 23,500');
  assert.strictEqual(calculated.summary.udharGiven, 6500, 'Udhar given should increase from 5,000 to 6,500');
  assert.strictEqual(calculated.summary.todayUnitsSold, 13, 'Units sold should increase by 3');
  assert.strictEqual(calculated.recentOrders[0].orderNumber, 'NPOS-OFF-000001');
  assert.strictEqual(calculated.recentOrders[0].isOffline, true);

  console.log('✅ ALL OFFLINE DASHBOARD METRICS CALCULATIONS PASSED 100%!');
}

runTest().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
