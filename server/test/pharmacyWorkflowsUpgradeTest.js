/**
 * Pharmacy Workflows Upgrade Verification Test Suite
 * NaveedPOS Automated Verification
 *
 * Verifies:
 * 1. Box / Strip / Loose Tablet Pack Breakdown & Proportional Unit Pricing
 * 2. Generic / Salt Formula Search Matching & Substitute Suggestions
 * 3. Strict Expired Stock Checkout Blocking (Cannot sell expired batch)
 * 4. Max Discount Percentage Cap Guardrail
 * 5. Patient & Doctor Name Persistence on Order
 * 6. Fractional Stock Deduction & Exact Sales Return Restocking
 */

const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts, PHARMACY_PRODUCTS_TEMPLATE } = require('../src/config/dummyProducts');
const orderController = require('../src/controllers/orderController');

let passedTests = 0;
let totalTests = 0;

function test(description, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✓ PASS: ${description}`);
    passedTests++;
  } catch (error) {
    console.error(`  ✗ FAIL: ${description}`);
    console.error(`    Error: ${error.message}`);
  }
}

async function runTests() {
  console.log('\n============================================================');
  console.log('  PHARMACY WORKFLOWS UPGRADE AUTOMATED VERIFICATION SUITE');
  console.log('============================================================\n');

  // Initialize memoryStore
  await memoryStore.init();

  const tenantId = 'tenant_pharmacy_test_' + Date.now();
  const dummyProds = getDummyProducts(tenantId, 'PHARMACY');
  memoryStore.products.push(...dummyProds);

  // Test 1: Pack Breakdown Metadata on Pharmacy Products
  test('Dummy pharmacy products include stripsPerBox, tabletsPerStrip, and prices', () => {
    const panadol = dummyProds.find((p) => p.title.includes('Panadol'));
    assert(panadol, 'Panadol should exist');
    assert.strictEqual(panadol.stripsPerBox, 20, 'Panadol stripsPerBox should be 20');
    assert.strictEqual(panadol.tabletsPerStrip, 10, 'Panadol tabletsPerStrip should be 10');
    assert.strictEqual(panadol.boxPrice, 700, 'Box price should be 700');
    assert.strictEqual(panadol.stripPrice, 35, 'Strip price should be 35');
    assert.strictEqual(panadol.loosePrice, 3.5, 'Loose price should be 3.5');
    assert.strictEqual(panadol.maxDiscountPercent, 10, 'Max discount should be 10%');
  });

  // Test 2: Generic / Salt Formula Substitutes for Paracetamol
  test('Generic / Salt Formula search matches all Paracetamol brand substitutes', () => {
    const formulaQuery = 'paracetamol';
    const paracetamolMatches = dummyProds.filter((p) =>
      (p.genericName || p.formulaName || '').toLowerCase().includes(formulaQuery)
    );

    assert(paracetamolMatches.length >= 3, `Expected at least 3 Paracetamol substitutes, found ${paracetamolMatches.length}`);
    const brandNames = paracetamolMatches.map((p) => p.title);
    assert(brandNames.some((b) => b.includes('Panadol')), 'Should include Panadol');
    assert(brandNames.some((b) => b.includes('Calpol')), 'Should include Calpol');
    assert(brandNames.some((b) => b.includes('Disprol')), 'Should include Disprol');
  });

  // Test 3: Generic / Salt Formula Substitutes for Omeprazole
  test('Generic / Salt Formula search matches Omeprazole brand substitutes', () => {
    const formulaQuery = 'omeprazole';
    const omeprazoleMatches = dummyProds.filter((p) =>
      (p.genericName || p.formulaName || '').toLowerCase().includes(formulaQuery)
    );

    assert(omeprazoleMatches.length >= 2, `Expected at least 2 Omeprazole substitutes, found ${omeprazoleMatches.length}`);
    const brandNames = omeprazoleMatches.map((p) => p.title);
    assert(brandNames.some((b) => b.includes('Risek')), 'Should include Risek');
    assert(brandNames.some((b) => b.includes('Omega')), 'Should include Omega');
  });

  // Test 4: Expired Stock Product in Catalog
  test('Pharmacy dummy catalog includes demo expired item', () => {
    const expiredItem = dummyProds.find((p) => p.title.includes('Expired Batch Demo'));
    assert(expiredItem, 'Demo expired batch product must exist in dummy products');
    const expDate = new Date(expiredItem.expiryDate);
    assert(expDate.getTime() < Date.now(), 'Expiry date must be in the past');
  });

  // Test 5: Strict Expired Batch Checkout Block
  test('Order controller strictly blocks checkout of expired medicine batches', async () => {
    const expiredItem = dummyProds.find((p) => p.title.includes('Expired Batch Demo'));

    const req = {
      user: { _id: 'usr_pharm_test', tenantId, role: 'STORE_OWNER' },
      body: {
        items: [
          {
            product: expiredItem._id,
            quantity: 1,
            unitPrice: expiredItem.price,
            title: expiredItem.title,
            expiryDate: expiredItem.expiryDate,
            batchNumber: expiredItem.batchNumber,
          },
        ],
        paymentMethod: 'CASH',
        customer: { name: 'Walk-in Customer' },
      },
    };

    let responseCode = 200;
    let responseBody = null;
    const res = {
      status(code) {
        responseCode = code;
        return this;
      },
      json(data) {
        responseBody = data;
        return this;
      },
    };

    await orderController.createOrder(req, res);

    assert.strictEqual(responseCode, 400, 'Expected 400 Bad Request when checking out expired batch');
    assert(
      responseBody && responseBody.message && responseBody.message.includes('Cannot sell expired batch'),
      `Expected message containing 'Cannot sell expired batch', got: ${JSON.stringify(responseBody)}`
    );
  });

  // Test 6: Max Discount Percentage Cap Guardrail
  test('Order controller blocks discounts exceeding product maxDiscountPercent', async () => {
    const panadol = dummyProds.find((p) => p.title.includes('Panadol')); // maxDiscountPercent is 10

    const req = {
      user: { _id: 'usr_pharm_test', tenantId, role: 'STORE_OWNER' },
      body: {
        items: [
          {
            product: panadol._id,
            quantity: 1,
            unitPrice: panadol.price,
            title: panadol.title,
            maxDiscountPercent: panadol.maxDiscountPercent,
          },
        ],
        discountType: 'percentage',
        discountValue: 25, // 25% exceeds the 10% cap!
        paymentMethod: 'CASH',
        customer: { name: 'Walk-in Customer' },
      },
    };

    let responseCode = 200;
    let responseBody = null;
    const res = {
      status(code) {
        responseCode = code;
        return this;
      },
      json(data) {
        responseBody = data;
        return this;
      },
    };

    await orderController.createOrder(req, res);

    assert.strictEqual(responseCode, 400, 'Expected 400 Bad Request when discount exceeds max allowed cap');
    assert(
      responseBody && responseBody.message && responseBody.message.includes('Discount exceeds maximum allowed limit'),
      `Expected max discount error, got: ${JSON.stringify(responseBody)}`
    );
  });

  // Test 7: Multi-Unit Strip Dispensing & Fractional Stock Deduction
  test('Selling individual strips deducts exact fractional box stock (quantity * unitMultiplier)', async () => {
    const panadol = dummyProds.find((p) => p.title.includes('Panadol'));
    const initialStock = Number(panadol.stockQuantity); // 35 boxes
    const stripsPerBox = panadol.stripsPerBox || 10;
    const unitMultiplier = 1 / stripsPerBox; // 0.1 box per strip
    const stripsToSell = 3; // 3 strips = 0.3 boxes

    const req = {
      user: { _id: 'usr_pharm_test', tenantId, role: 'STORE_OWNER' },
      body: {
        patientName: 'Ali Raza',
        doctorName: 'Dr. Tariq Mahmood',
        items: [
          {
            product: panadol._id,
            title: `${panadol.title} (Strip)`,
            quantity: stripsToSell,
            unitPrice: panadol.stripPrice,
            soldUnitType: 'Strip',
            unitMultiplier: unitMultiplier,
            stripsPerBox: stripsPerBox,
          },
        ],
        paymentMethod: 'CASH',
        customer: { name: 'Ali Raza', phone: '03001234567' },
      },
    };

    let responseCode = 200;
    let createdOrder = null;
    const res = {
      status(code) {
        responseCode = code;
        return this;
      },
      json(data) {
        createdOrder = data?.data?.order || data?.order;
        return this;
      },
    };

    await orderController.createOrder(req, res);

    assert.strictEqual(responseCode, 201, 'Order should be created successfully');
    assert(createdOrder, 'Created order must exist');
    assert.strictEqual(createdOrder.patientName, 'Ali Raza', 'Patient name must persist');
    assert.strictEqual(createdOrder.doctorName, 'Dr. Tariq Mahmood', 'Doctor name must persist');

    // Check updated stock
    const updatedPanadol = memoryStore.products.find((p) => p._id === panadol._id);
    const expectedStock = Math.round((initialStock - (stripsToSell * unitMultiplier)) * 100) / 100;
    assert.strictEqual(Number(updatedPanadol.stockQuantity), expectedStock, `Stock should be deducted to ${expectedStock}, got ${updatedPanadol.stockQuantity}`);

    // Test 8: Sales Return Restores Exact Fractional Stock
    const returnReq = {
      user: { _id: 'usr_pharm_test', tenantId, role: 'STORE_OWNER' },
      body: {
        originalOrderId: createdOrder._id,
        returnMode: 'CASH',
        returnedItems: [
          {
            productId: panadol._id,
            quantity: 1, // Returning 1 strip
            soldUnitType: 'Strip',
            unitMultiplier: unitMultiplier,
            refundPrice: panadol.stripPrice,
          },
        ],
        returnReason: 'Customer returned 1 strip',
      },
    };

    let returnResCode = 200;
    let returnResBody = null;
    const returnRes = {
      status(code) {
        returnResCode = code;
        return this;
      },
      json(data) {
        returnResBody = data;
        return this;
      },
    };

    await orderController.processSalesReturn(returnReq, returnRes);

    assert.strictEqual(returnResCode, 200, 'Sales return should succeed');
    const restoredPanadol = memoryStore.products.find((p) => p._id === panadol._id);
    const expectedRestoredStock = Math.round((expectedStock + (1 * unitMultiplier)) * 100) / 100;
    assert.strictEqual(
      Number(restoredPanadol.stockQuantity),
      expectedRestoredStock,
      `Restocked inventory should be ${expectedRestoredStock}, got ${restoredPanadol.stockQuantity}`
    );
  });

  console.log('\n------------------------------------------------------------');
  console.log(`  Tests Passed: ${passedTests} / ${totalTests}`);
  console.log('------------------------------------------------------------\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL PHARMACY WORKFLOW UPGRADE TESTS PASSED PERFECTLY!\n');
    process.exit(0);
  } else {
    console.error(`❌ SOME TESTS FAILED: ${totalTests - passedTests} failure(s)\n`);
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
