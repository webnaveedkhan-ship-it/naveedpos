const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { getLowStockProducts, quickRestock } = require('../src/controllers/productController');

async function runLowStockAlertsTest() {
  console.log('--- Starting All 8 Business Modules Low Stock Alerts Verification ---');
  await memoryStore.init();

  const businessModules = [
    { type: 'FOOTWEAR', tenantId: 'tenant_2', expectedUnit: 'Pairs' },
    { type: 'GARMENTS', tenantId: 'tenant_3', expectedUnit: 'Pcs' },
    { type: 'SUPERMARKET', tenantId: 'tenant_1', expectedUnit: 'Units' },
    { type: 'PERFUME', tenantId: 'tenant_trial_1', expectedUnit: 'Bottles/Tolas' },
    { type: 'COSMETICS', tenantId: 'tenant_cosmetics_1', expectedUnit: 'Units' },
    { type: 'RESTAURANT_CAFE', tenantId: 'tenant_restaurant_1', expectedUnit: 'Portions/Packs' },
    { type: 'PHARMACY', tenantId: 'tenant_pharmacy_1', expectedUnit: 'Strips/Boxes' },
    { type: 'WHOLESALE', tenantId: 'tenant_wholesale_1', expectedUnit: 'Cartons' },
  ];

  // 1. Verify Low Stock Detection for each of the 8 business modules
  for (const mod of businessModules) {
    const user = {
      _id: `usr_${mod.type.toLowerCase()}_test`,
      name: `Owner of ${mod.type}`,
      role: 'STORE_OWNER',
      tenantId: mod.tenantId,
      businessType: mod.type,
    };

    let resultProducts = [];
    let count = 0;

    const res = {
      status: (code) => ({
        json: (data) => {
          assert.strictEqual(code, 200);
          assert.strictEqual(data.success, true);
          resultProducts = data.products || data.items || [];
          count = data.count;
        },
      }),
    };

    await getLowStockProducts(
      { user, query: { businessType: mod.type, threshold: 10 } },
      res,
      (err) => {
        throw err;
      }
    );

    console.log(`✅ [${mod.type}]: Found ${count} low stock items. Top item: "${resultProducts[0]?.title || 'N/A'}" (Stock: ${resultProducts[0]?.stockQuantity})`);
    assert.ok(count > 0, `Expected at least 1 low-stock item for module ${mod.type}`);

    // Verify variants broken run detection
    const firstItem = resultProducts[0];
    const threshold = Number(firstItem.lowStockAlert || firstItem.lowStockThreshold || 10);
    const parentStock = Number(firstItem.stockQuantity ?? firstItem.stock ?? 0);
    const hasLowVariant =
      Array.isArray(firstItem.variants) &&
      firstItem.variants.some((v) => Number(v.stockQuantity ?? 0) <= 3);

    assert.ok(
      parentStock <= threshold || hasLowVariant,
      `Item ${firstItem.title} in ${mod.type} must meet parentStock <= threshold or have low variants`
    );
  }

  // 2. Test Quick Restock Flow
  console.log('\n--- Testing Quick Restock on Low Stock Item ---');
  const user = {
    _id: 'usr_footwear_test',
    tenantId: 'tenant_1',
    businessType: 'FOOTWEAR',
  };

  // Find a low stock footwear product in memoryStore
  let lowProduct = memoryStore.products.find(
    (p) =>
      p.businessType === 'FOOTWEAR' &&
      (Number(p.stockQuantity) <= 5 || (p.variants && p.variants.some((v) => Number(v.stockQuantity) <= 2)))
  );

  assert.ok(lowProduct, 'Found low stock product in memory store');
  const initialStock = Number(lowProduct.stockQuantity);
  const qtyToAdd = 25;

  let restockedProduct = null;
  const restockRes = {
    status: (code) => ({
      json: (data) => {
        assert.strictEqual(code, 200);
        assert.strictEqual(data.success, true);
        restockedProduct = data.product;
      },
    }),
  };

  await quickRestock(
    {
      user,
      params: { id: lowProduct._id },
      body: { quantityToAdd: qtyToAdd, newCostPrice: 3200 },
    },
    restockRes,
    (err) => {
      throw err;
    }
  );

  console.log(`✅ Quick restock executed: Initial Stock = ${initialStock}, Added = +${qtyToAdd}, New Stock = ${restockedProduct.stockQuantity}`);
  assert.strictEqual(restockedProduct.stockQuantity, initialStock + qtyToAdd);
  assert.strictEqual(restockedProduct.costPrice, 3200);

  // If product has variants, verify variants were restocked as well
  if (Array.isArray(restockedProduct.variants) && restockedProduct.variants.length > 0) {
    restockedProduct.variants.forEach((v) => {
      console.log(`   Variant [${v.size} / ${v.color}]: stock = ${v.stockQuantity}`);
      assert.ok(Number(v.stockQuantity) > 0, 'Variant stock should be > 0 after replenishment');
    });
  }

  console.log('\n🎉 ALL 8 BUSINESS MODULES LOW STOCK ALERTS & RESTOCK TESTS PASSED SUCCESSFULLY! 🎉\n');
}

runLowStockAlertsTest().catch((err) => {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
});
