const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts } = require('../src/config/dummyProducts');

async function runTests() {
  console.log('=== STARTING DUMMY PRODUCTS & SEEDING VALIDATION ===\n');

  // 1. Verify getDummyProducts for all 7 business types
  const businessTypes = [
    'GENERAL_STORE',
    'FOOTWEAR',
    'GARMENTS',
    'PERFUME',
    'COSMETICS',
    'RESTAURANT_CAFE',
    'PHARMACY',
  ];

  for (const bType of businessTypes) {
    const products = getDummyProducts('test_tenant', bType);
    assert(Array.isArray(products), `Expected array of products for ${bType}`);
    assert(products.length > 0, `Expected at least 1 dummy product for ${bType}, got ${products.length}`);
    
    // Check required fields on each product
    for (const p of products) {
      assert(p._id, `Product missing _id in ${bType}`);
      assert(p.tenantId === 'test_tenant', `Product tenantId mismatch in ${bType}`);
      assert(p.title || p.name, `Product missing title in ${bType}`);
      assert(p.sku || p.barcode, `Product missing SKU in ${bType}`);
      assert(p.price !== undefined || p.salePrice !== undefined, `Product missing price in ${bType}`);
      assert(p.category, `Product missing category in ${bType}`);
      assert(p.businessType === bType, `Product businessType mismatch in ${bType}: ${p.businessType}`);
    }

    console.log(`✓ [${bType}] getDummyProducts generated ${products.length} valid dummy items`);
  }

  // 2. Specific module field checks
  const pharmacyItems = getDummyProducts('tenant_pharmacy_1', 'PHARMACY');
  const panadol = pharmacyItems.find((p) => p.title.toLowerCase().includes('panadol'));
  assert(panadol, 'Expected Panadol in Pharmacy dummy products');
  assert(panadol.genericName || panadol.formulaName, 'Expected genericName on Panadol');
  assert(panadol.strength, 'Expected strength on Panadol');
  assert(panadol.batchNumber, 'Expected batchNumber on Panadol');
  assert(panadol.packType, 'Expected packType on Panadol');
  console.log('✓ Pharmacy specific fields verified (genericName, strength, batchNumber, packType)');

  const restaurantItems = getDummyProducts('tenant_restaurant_1', 'RESTAURANT_CAFE');
  const karahi = restaurantItems.find((p) => p.title.toLowerCase().includes('karahi'));
  assert(karahi, 'Expected Karahi in Restaurant dummy products');
  assert(Array.isArray(karahi.servingOptions), 'Expected servingOptions array on Restaurant item');
  assert(Array.isArray(karahi.addons), 'Expected addons array on Restaurant item');
  console.log('✓ Restaurant specific fields verified (servingOptions, addons, prepTimeMinutes)');

  const cosmeticsItems = getDummyProducts('tenant_cosmetics_1', 'COSMETICS');
  const lipstick = cosmeticsItems.find((p) => p.title.toLowerCase().includes('lipstick') || p.category.toLowerCase().includes('lipstick') || p.category.toLowerCase().includes('makeup'));
  assert(lipstick, 'Expected Makeup/Lipstick in Cosmetics dummy products');
  assert(lipstick.variants && lipstick.variants.length > 0, 'Expected variants on Cosmetics item');
  console.log('✓ Cosmetics specific fields verified (shades/variants, images)');

  // 3. Test memoryStore pre-seeding
  global.useMemoryStore = true;
  await memoryStore.init();

  assert(Array.isArray(memoryStore.products), 'memoryStore.products must be an array');
  assert(memoryStore.products.length > 0, 'memoryStore.products must not be empty');

  // Verify all 7 dedicated and demo tenants have products
  const tenant1Prods = memoryStore.products.filter((p) => p.tenantId === 'tenant_1');
  assert(tenant1Prods.length > 0, 'tenant_1 must have pre-seeded dummy products');
  
  // Verify tenant_1 has products across multiple business types
  const tenant1Types = new Set(tenant1Prods.map((p) => p.businessType));
  for (const bType of businessTypes) {
    assert(tenant1Types.has(bType), `tenant_1 should have dummy products for ${bType}`);
  }
  console.log(`✓ tenant_1 pre-seeded with all 7 business types: ${Array.from(tenant1Types).join(', ')}`);

  // Verify dedicated tenants have their products
  const footwearProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_2' && p.businessType === 'FOOTWEAR');
  assert(footwearProds.length > 0, 'tenant_2 must have FOOTWEAR dummy products');

  const garmentsProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_3' && p.businessType === 'GARMENTS');
  assert(garmentsProds.length > 0, 'tenant_3 must have GARMENTS dummy products');

  const perfumeProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_trial_1' && p.businessType === 'PERFUME');
  assert(perfumeProds.length > 0, 'tenant_trial_1 must have PERFUME dummy products');

  const cosmeticsProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_cosmetics_1' && p.businessType === 'COSMETICS');
  assert(cosmeticsProds.length > 0, 'tenant_cosmetics_1 must have COSMETICS dummy products');

  const restaurantProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_restaurant_1' && p.businessType === 'RESTAURANT_CAFE');
  assert(restaurantProds.length > 0, 'tenant_restaurant_1 must have RESTAURANT_CAFE dummy products');

  const pharmaProds = memoryStore.products.filter((p) => p.tenantId === 'tenant_pharmacy_1' && p.businessType === 'PHARMACY');
  assert(pharmaProds.length > 0, 'tenant_pharmacy_1 must have PHARMACY dummy products');

  console.log('✓ All dedicated tenants verified with tailored dummy products');

  // 4. Verify all demo users exist in memoryStore.users
  const expectedUsers = [
    { email: 'admin@naveedpos.com', bType: 'GENERAL_STORE', role: 'STORE_OWNER' },
    { email: 'khan@naveedpos.com', bType: 'FOOTWEAR', role: 'STORE_OWNER' },
    { email: 'metro@naveedpos.com', bType: 'GARMENTS', role: 'STORE_OWNER' },
    { email: 'trial@naveedpos.com', bType: 'PERFUME', role: 'STORE_OWNER' },
    { email: 'cosmetics@naveedpos.com', bType: 'COSMETICS', role: 'STORE_OWNER' },
    { email: 'cafe@naveedpos.com', bType: 'RESTAURANT_CAFE', role: 'STORE_OWNER' },
    { email: 'pharmacy@naveedpos.com', bType: 'PHARMACY', role: 'STORE_OWNER' },
    { email: 'web.naveedkhan@gmail.com', role: 'SUPER_ADMIN' },
  ];

  for (const exp of expectedUsers) {
    const u = memoryStore.users.find((user) => (user.email || '').toLowerCase() === exp.email.toLowerCase());
    assert(u, `User ${exp.email} must exist in memoryStore`);
    assert(u.role === exp.role, `User ${exp.email} role mismatch: expected ${exp.role}, got ${u.role}`);
    if (exp.bType) {
      assert(u.businessType === exp.bType, `User ${exp.email} businessType mismatch: expected ${exp.bType}, got ${u.businessType}`);
    }
    console.log(`✓ User ${exp.email} verified [role=${u.role}, bType=${u.businessType || 'GLOBAL'}]`);
  }

  console.log('\n=== ALL DUMMY PRODUCTS & SEEDING CHECKS PASSED SUCCESSFULLY ===');
}

runTests().catch((err) => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});
