/**
 * Offline Sync & Idempotency Verification Test
 * Verifies that orders and Khata payments with clientTxnId succeed,
 * and duplicate sync attempts are handled idempotently without duplicate charges.
 */

const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { createOrder } = require('../src/controllers/orderController');
const { recordKhataPayment } = require('../src/controllers/khataController');

async function runOfflineSyncTests() {
  console.log('=== Starting Offline Sync & Idempotency Test ===');
  await memoryStore.init();

  const user = {
    _id: 'usr_cosmetics_1',
    name: 'Ayesha Khan',
    role: 'STORE_OWNER',
    tenantId: 'tenant_cosmetics_1',
    businessType: 'COSMETICS',
  };

  const testClientTxnId = 'off_ord_test_' + Date.now();

  const req1 = {
    user,
    body: {
      tenantId: user.tenantId,
      clientTxnId: testClientTxnId,
      isOfflineSync: true,
      offlineCreatedAt: new Date().toISOString(),
      orderNumber: 'NPOS-OFF-' + Date.now().toString().slice(-6),
      items: [
        {
          product: 'prod_seed_tenant_cosmetics_1_cosmetics_0_test',
          sku: 'MAY-FND-001',
          name: 'Maybelline Fit Me Matte Liquid Foundation (30ml)',
          price: 1750,
          quantity: 2,
          total: 3500,
        },
      ],
      subtotal: 3500,
      totalAmount: 3500,
      grandTotal: 3500,
      paymentMethod: 'CASH',
      paymentDetails: {
        cashTendered: 4000,
        changeGiven: 500,
        cashAmount: 3500,
      },
      customer: {
        name: 'Walk-in Customer',
        phone: '03001234567',
      },
    },
  };

  let resData1 = null;
  const res1 = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      resData1 = data;
      return this;
    },
  };

  console.log('1. Submitting first offline order sync...');
  await createOrder(req1, res1);

  if (!resData1 || !resData1.success) {
    throw new Error(`First order sync failed: ${JSON.stringify(resData1)}`);
  }
  console.log(`✅ First order synced successfully with ID: ${resData1.order._id}, orderNumber: ${resData1.order.orderNumber}`);

  console.log('2. Retrying same order with identical clientTxnId (idempotency test)...');
  let resData2 = null;
  const res2 = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      resData2 = data;
      return this;
    },
  };

  await createOrder(req1, res2);

  if (!resData2 || !resData2.success || !resData2.alreadySynced) {
    throw new Error(`Idempotency check failed: expected alreadySynced: true, got ${JSON.stringify(resData2)}`);
  }
  console.log('✅ Idempotent duplicate check passed: returned existing order without creating duplicate!');

  console.log('3. Testing Khata payment idempotency with clientTxnId...');
  const testKhataTxnId = 'off_kht_test_' + Date.now();
  const existingKhata = memoryStore.khatas.find((k) => k.tenantId === user.tenantId);
  const targetKhataId = existingKhata ? existingKhata._id : 'cust_cosmetics_parlor_1';

  const khataReq1 = {
    user,
    params: { id: targetKhataId },
    body: {
      clientTxnId: testKhataTxnId,
      amount: 500,
      paymentMethod: 'CASH',
      notes: 'Offline Wasooli Test',
    },
  };

  let khataResData1 = null;
  const khataRes1 = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      khataResData1 = data;
      return this;
    },
  };

  await recordKhataPayment(khataReq1, khataRes1);
  if (!khataResData1 || !khataResData1.success) {
    throw new Error(`First Khata payment failed: ${JSON.stringify(khataResData1)}`);
  }
  console.log(`✅ Khata payment recorded successfully with ID: ${khataResData1.transaction?._id}`);

  console.log('4. Retrying same Khata payment with identical clientTxnId...');
  let khataResData2 = null;
  const khataRes2 = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      khataResData2 = data;
      return this;
    },
  };

  await recordKhataPayment(khataReq1, khataRes2);
  if (!khataResData2 || !khataResData2.success || !khataResData2.alreadySynced) {
    throw new Error(`Khata idempotency check failed: ${JSON.stringify(khataResData2)}`);
  }
  console.log('✅ Khata duplicate check passed: returned alreadySynced: true without duplicate payment!');

  console.log('\n🎉 ALL OFFLINE SYNC & IDEMPOTENCY TESTS PASSED 100%!');
}

runOfflineSyncTests().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
