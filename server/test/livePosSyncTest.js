const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { createOrder, getOrders } = require('../src/controllers/orderController');
const { getDashboardStats } = require('../src/controllers/analyticsController');
const { getKhataMetrics } = require('../src/controllers/khataController');

async function runLivePosSyncTest() {
  console.log('--- Starting Live POS Order Sync & Metrics Verification ---');
  await memoryStore.init();

  const user = {
    _id: 'usr_cosmetics_1',
    name: 'Ayesha Khan',
    role: 'STORE_OWNER',
    tenantId: 'tenant_cosmetics_1',
    businessType: 'COSMETICS'
  };

  // 1. Initial State Check for tenant_cosmetics_1
  let initialRevenue = 0;
  let initialUnits = 0;
  const initialAnalyticsRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        assert.strictEqual(data.success, true);
        initialRevenue = data.summary.todayRevenue;
        initialUnits = data.summary.todayUnitsSold;
        console.log(`✅ [Initial State]: Today Revenue = Rs. ${initialRevenue}, Units Sold = ${initialUnits}`);
      }
    })
  };
  await getDashboardStats({ user, query: {} }, initialAnalyticsRes, (e) => { throw e; });

  // Check Khata initial
  let initialKhata = 0;
  const khataRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        initialKhata = data.metrics.totalMarketDebt;
        console.log(`✅ [Initial Khata]: Total Debt = Rs. ${initialKhata}, Debtors = ${data.metrics.totalDebtorsCount}`);
        assert.strictEqual(initialKhata, 6600, 'Khata debt is exactly 6600 for cosmetics parlor account');
      }
    })
  };
  await getKhataMetrics({ user, query: {} }, khataRes, (e) => { throw e; });

  // 2. Perform a POS Purchase (Sale)
  const purchaseAmount = 3500;
  const purchaseUnits = 2;
  const newSaleReq = {
    user,
    body: {
      items: [
        {
          product: 'prod_seed_tenant_cosmetics_1_cosmetics_0_test',
          sku: 'MAY-FND-001',
          title: 'Maybelline Fit Me Matte Liquid Foundation (30ml)',
          price: 1750,
          costPrice: 1100,
          quantity: purchaseUnits,
          subtotal: purchaseAmount,
        }
      ],
      subtotal: purchaseAmount,
      grandTotal: purchaseAmount,
      paymentMethod: 'CASH',
      paymentDetails: { cashTendered: 4000, changeGiven: 500 },
      businessType: 'COSMETICS',
    }
  };

  let createdOrder = null;
  const createOrderRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 201);
        assert.strictEqual(data.success, true);
        createdOrder = data.order;
        console.log(`✅ [Sale Completed]: Order #${createdOrder.orderNumber} placed for Rs. ${createdOrder.grandTotal}`);
      }
    })
  };
  await createOrder(newSaleReq, createOrderRes, (e) => { throw e; });
  assert(createdOrder !== null, 'Order should be created successfully');

  // 3. Immediately Re-fetch Analytics (Simulate Dashboard refresh)
  let updatedRevenue = 0;
  let updatedUnits = 0;
  const postSaleAnalyticsRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        updatedRevenue = data.summary.todayRevenue;
        updatedUnits = data.summary.todayUnitsSold;
        console.log(`✅ [Post-Sale State]: Today Revenue = Rs. ${updatedRevenue}, Units Sold = ${updatedUnits}`);
      }
    })
  };
  await getDashboardStats({ user, query: {} }, postSaleAnalyticsRes, (e) => { throw e; });

  assert.strictEqual(
    updatedRevenue,
    initialRevenue + purchaseAmount,
    `Today's sales should automatically increment by Rs. ${purchaseAmount} (Old: ${initialRevenue}, New: ${updatedRevenue})`
  );
  assert.strictEqual(
    updatedUnits,
    initialUnits + purchaseUnits,
    `Units sold should automatically increment by ${purchaseUnits} (Old: ${initialUnits}, New: ${updatedUnits})`
  );

  // 4. Test Orders Query
  let ordersList = [];
  const getOrdersRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        ordersList = data.orders;
        console.log(`✅ [Get Orders]: Retrieved ${ordersList.length} orders for tenant`);
      }
    })
  };
  await getOrders({ user, query: { limit: 10 } }, getOrdersRes, (e) => { throw e; });
  assert.strictEqual(ordersList[0].orderNumber, createdOrder.orderNumber, 'Latest order should appear at top');

  // 5. Test Khata (Udhar) Purchase
  const khataAmount = 2400;
  const khataSaleReq = {
    user,
    body: {
      items: [
        {
          product: 'prod_seed_tenant_cosmetics_1_cosmetics_0_test',
          sku: 'MAY-FND-001',
          title: 'Maybelline Fit Me Matte Liquid Foundation (30ml)',
          price: 2400,
          costPrice: 1500,
          quantity: 1,
          subtotal: khataAmount,
        }
      ],
      subtotal: khataAmount,
      grandTotal: khataAmount,
      paymentMethod: 'KHATA',
      customer: { khataId: 'khata_cos_1', name: 'Arooj Beauty Parlour & Salon', phone: '0302-8877665' },
      businessType: 'COSMETICS',
    }
  };

  const khataSaleRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 201);
        console.log(`✅ [Khata Sale Completed]: Recorded Udhar Rs. ${khataAmount} on Customer Khata`);
      }
    })
  };
  await createOrder(khataSaleReq, khataSaleRes, (e) => { throw e; });

  // Re-check Khata metrics
  const postKhataRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        console.log(`✅ [Updated Khata]: Total Debt = Rs. ${data.metrics.totalMarketDebt}`);
        assert.strictEqual(data.metrics.totalMarketDebt, initialKhata + khataAmount, 'Khata debt incremented accurately');
      }
    })
  };
  await getKhataMetrics({ user, query: {} }, postKhataRes, (e) => { throw e; });

  console.log('\n🎉 ALL LIVE POS ORDER SYNC & METRICS TESTS PASSED SUCCESSFULLY!');
}

runLivePosSyncTest().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
