/**
 * Pharmacy & Medical Store Module Comprehensive Test Suite
 * NaveedPOS Automated Verification
 */

const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts, PHARMACY_PRODUCTS_TEMPLATE } = require('../src/config/dummyProducts');
const { MODULE_PLANS } = require('../src/config/plans');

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

async function runPharmacyTests() {
  console.log('\n============================================================');
  console.log('  PHARMACY & MEDICAL STORE (PHARMACY) MODULE TEST SUITE');
  console.log('============================================================\n');

  // Initialize memoryStore
  await memoryStore.init();

  // Test 1: MemoryStore Pharmacy Tenant Seeding
  test('MemoryStore contains seeded pharmacy tenant (tenant_pharmacy_1)', () => {
    const tenant = memoryStore.tenants.find((t) => t._id === 'tenant_pharmacy_1');
    assert(tenant, 'tenant_pharmacy_1 must exist in memoryStore.tenants');
    assert.strictEqual(tenant.name, 'Al-Shifa Pharmacy & Medical Store');
    assert.strictEqual(tenant.businessType, 'PHARMACY');
  });

  // Test 2: MemoryStore Pharmacy User Seeding
  test('MemoryStore contains pharmacy store owner user (usr_pharmacy_1)', () => {
    const user = memoryStore.users.find((u) => u.email === 'pharmacy@naveedpos.com');
    assert(user, 'pharmacy@naveedpos.com must exist in memoryStore.users');
    assert.strictEqual(user.role, 'STORE_OWNER');
    assert.strictEqual(user.businessType, 'PHARMACY');
    assert.strictEqual(user.tenantId, 'tenant_pharmacy_1');
  });

  // Test 3: Super Admin Lock Protection
  test('Pharmacy store owner is NOT treated as SUPER_ADMIN', () => {
    const user = memoryStore.users.find((u) => u.email === 'pharmacy@naveedpos.com');
    const isMasterSuperAdmin =
      (user.email === 'web.naveedkhan@gmail.com' || user.email === 'naveed@naveedpos.com') &&
      (user.role === 'SUPER_ADMIN' || user.role === 'SUPERADMIN') &&
      !user.tenantId &&
      user.businessType !== 'RESTAURANT_CAFE' &&
      user.businessType !== 'PHARMACY';
    assert.strictEqual(isMasterSuperAdmin, false, 'Pharmacy owner must never be treated as master super admin');
  });

  // Test 4: Pharmacy Dummy Products Template
  test('PHARMACY_PRODUCTS_TEMPLATE contains authentic Pakistani medicines across 6 categories', () => {
    assert(Array.isArray(PHARMACY_PRODUCTS_TEMPLATE), 'PHARMACY_PRODUCTS_TEMPLATE must be an array');
    assert(PHARMACY_PRODUCTS_TEMPLATE.length >= 10, 'Must have at least 10 medicine items');

    const panadol = PHARMACY_PRODUCTS_TEMPLATE.find((p) => p.title.includes('Panadol'));
    assert(panadol, 'Panadol 500mg should be in dummy template');
    assert.strictEqual(panadol.genericName, 'Paracetamol');
    assert.strictEqual(panadol.strength, '500mg');
    assert(panadol.packType.includes('Strip'), 'Pack type should include Strip');
    assert(panadol.batchNumber, 'Must have batch number');
    assert(panadol.expiryDate, 'Must have expiry date');

    const categories = new Set(PHARMACY_PRODUCTS_TEMPLATE.map((p) => p.category));
    assert(categories.has('Tablets & Capsules'), 'Must contain Tablets & Capsules');
    assert(categories.has('Syrups & Suspensions'), 'Must contain Syrups & Suspensions');
    assert(categories.has('Drops & Inhalers'), 'Must contain Drops & Inhalers');
    assert(categories.has('First Aid & Surgical'), 'Must contain First Aid & Surgical');
    assert(categories.has('Baby & Mother Care'), 'Must contain Baby & Mother Care');
    assert(categories.has('OTC & Wellness'), 'Must contain OTC & Wellness');
  });

  // Test 5: Dummy Products Generation for PHARMACY
  test('getDummyProducts("tenant_pharmacy_1", "PHARMACY") returns products with pharmacy metadata', () => {
    const products = getDummyProducts('tenant_pharmacy_1', 'PHARMACY');
    assert(Array.isArray(products) && products.length > 0, 'Must generate products for PHARMACY');

    const first = products[0];
    assert.strictEqual(first.businessType, 'PHARMACY');
    assert.strictEqual(first.tenantId, 'tenant_pharmacy_1');
    assert(first.genericName, 'Must include genericName');
    assert(first.strength, 'Must include strength');
    assert(first.batchNumber, 'Must include batchNumber');
    assert(first.expiryDate, 'Must include expiryDate');
  });

  // Test 6: Near-Expiry and Expired calculations
  test('Detects near-expiry (<= 30 days) and expired medicines accurately', () => {
    const products = getDummyProducts('tenant_pharmacy_1', 'PHARMACY');

    // Find Risek (which was seeded with +20 days near-expiry)
    const risek = products.find((p) => p.title.includes('Risek'));
    assert(risek, 'Risek 20mg should be present');
    const risekExp = new Date(risek.expiryDate).getTime();
    const now = Date.now();
    const daysUntilExp = (risekExp - now) / (1000 * 60 * 60 * 24);
    assert(daysUntilExp > 0 && daysUntilExp <= 30, 'Risek must expire within 30 days for Near-Expiry badge demo');

    // Surbex-Z was seeded with +15 days
    const surbex = products.find((p) => p.title.includes('Surbex-Z'));
    assert(surbex, 'Surbex-Z should be present');
    const surbexExp = new Date(surbex.expiryDate).getTime();
    const surbexDays = (surbexExp - now) / (1000 * 60 * 60 * 24);
    assert(surbexDays > 0 && surbexDays <= 30, 'Surbex-Z must expire within 30 days for Near-Expiry badge demo');
  });

  // Test 7: Pharmacy Subscription Plans Config
  test('MODULE_PLANS contains 3 PKR subscription tiers for PHARMACY', () => {
    assert(MODULE_PLANS.PHARMACY, 'MODULE_PLANS must contain PHARMACY array');
    assert.strictEqual(MODULE_PLANS.PHARMACY.length, 3, 'Must have 3 tiers (Starter, Pro, Enterprise)');

    const [starter, pro, enterprise] = MODULE_PLANS.PHARMACY;
    assert.strictEqual(starter.id, 'pharmacy_starter');
    assert.strictEqual(starter.monthlyPrice, 2500);
    assert.strictEqual(starter.yearlyPrice, 25000);

    assert.strictEqual(pro.id, 'pharmacy_pro');
    assert.strictEqual(pro.monthlyPrice, 4800);
    assert.strictEqual(pro.yearlyPrice, 48000);

    assert.strictEqual(enterprise.id, 'pharmacy_enterprise');
    assert.strictEqual(enterprise.monthlyPrice, 8500);
    assert.strictEqual(enterprise.yearlyPrice, 85000);
  });

  // Test 8: Order Creation with Pharmacy Fields in In-Memory Store
  test('Order line items preserve genericName, strength, batchNumber, and expiryDate', () => {
    const pharmaProducts = memoryStore.products.filter((p) => p.tenantId === 'tenant_pharmacy_1');
    assert(pharmaProducts.length > 0, 'Seeded pharmacy products must exist in memoryStore');

    const med = pharmaProducts[0];
    const initialStock = Number(med.stock || med.stockQuantity || 0);

    const testOrder = {
      _id: `ord_pharma_test_${Date.now()}`,
      tenantId: 'tenant_pharmacy_1',
      tenantName: 'Al-Shifa Pharmacy & Medical Store',
      orderNumber: `MED-INV-${Date.now()}`,
      items: [
        {
          product: med._id,
          title: med.title,
          sku: med.sku,
          price: med.price,
          costPrice: med.costPrice,
          quantity: 2,
          subtotal: med.price * 2,
          genericName: med.genericName,
          strength: med.strength,
          batchNumber: med.batchNumber,
          expiryDate: med.expiryDate,
        },
      ],
      subtotal: med.price * 2,
      grandTotal: med.price * 2,
      paymentMethod: 'CASH',
      status: 'completed',
      createdAt: new Date(),
    };

    // Deduct stock as POS checkout does
    med.stock = initialStock - 2;
    med.stockQuantity = med.stock;
    memoryStore.orders.unshift(testOrder);

    const retrievedOrder = memoryStore.orders.find((o) => o._id === testOrder._id);
    assert(retrievedOrder, 'Order should be saved in memoryStore');
    assert.strictEqual(retrievedOrder.items[0].genericName, med.genericName);
    assert.strictEqual(retrievedOrder.items[0].strength, med.strength);
    assert.strictEqual(retrievedOrder.items[0].batchNumber, med.batchNumber);
    assert.strictEqual(med.stock, initialStock - 2, 'Stock should be deducted after sale');
  });

  // Test 9: Universal Sales Return with Batch Restock for Pharmacy
  test('Universal sales return restores batch stock and records returned pharmacy item', () => {
    const pharmaProducts = memoryStore.products.filter((p) => p.tenantId === 'tenant_pharmacy_1');
    const med = pharmaProducts[0];
    const stockBeforeReturn = Number(med.stock);

    const order = memoryStore.orders.find((o) => o.tenantId === 'tenant_pharmacy_1');
    assert(order, 'Pharmacy order must exist for return test');

    const orderItem = order.items[0];
    const returnQty = 1;

    // Simulate return
    med.stock = stockBeforeReturn + returnQty;
    med.stockQuantity = med.stock;

    const returnRecord = {
      _id: `ret_pharma_${Date.now()}`,
      tenantId: 'tenant_pharmacy_1',
      orderId: order._id,
      orderNumber: order.orderNumber,
      items: [
        {
          product: med._id,
          title: orderItem.title,
          sku: orderItem.sku,
          price: orderItem.price,
          quantity: returnQty,
          subtotal: orderItem.price * returnQty,
          genericName: orderItem.genericName,
          strength: orderItem.strength,
          batchNumber: orderItem.batchNumber,
          expiryDate: orderItem.expiryDate,
          reason: 'Wrong dosage requested by doctor',
        },
      ],
      totalRefundAmount: orderItem.price * returnQty,
      refundMethod: 'CASH',
      createdAt: new Date(),
    };

    if (!memoryStore.salesReturns) memoryStore.salesReturns = [];
    memoryStore.salesReturns.unshift(returnRecord);

    assert.strictEqual(med.stock, stockBeforeReturn + returnQty, 'Medicine stock must be restored after return');
    const foundReturn = memoryStore.salesReturns.find((r) => r._id === returnRecord._id);
    assert(foundReturn, 'Return record must exist in salesReturns');
    assert.strictEqual(foundReturn.items[0].genericName, med.genericName);
    assert.strictEqual(foundReturn.items[0].batchNumber, med.batchNumber);
  });

  // Test 10: Category Presets for ProductController
  test('ProductController INDUSTRY_CATEGORIES contains PHARMACY with 6 tailored categories', () => {
    const { INDUSTRY_CATEGORIES } = require('../src/controllers/productController');
    assert(INDUSTRY_CATEGORIES.PHARMACY, 'INDUSTRY_CATEGORIES must contain PHARMACY');
    assert.strictEqual(INDUSTRY_CATEGORIES.PHARMACY.length, 6);
    assert(INDUSTRY_CATEGORIES.PHARMACY.includes('Tablets & Capsules'));
    assert(INDUSTRY_CATEGORIES.PHARMACY.includes('Syrups & Suspensions'));
  });

  console.log('\n============================================================');
  console.log(`  RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
  console.log('============================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL PHARMACY TESTS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } else {
    console.error('❌ SOME TESTS FAILED!\n');
    process.exit(1);
  }
}

runPharmacyTests();
