/**
 * cosmeticsPlansAndPricingTest.js
 * Automated test suite verifying:
 * 1. Cosmetics & Beauty (COSMETICS) module plans in server/src/config/plans.js
 * 2. Super Admin Plans & Pricing API endpoints (getPlansConfiguration, updatePlansConfiguration)
 * 3. Quotas and limits synchronization via getPlanLimits
 * 4. Cosmetics category presets in productController
 */

global.useMemoryStore = true;
const memoryStore = require('../src/config/memoryStore');
const { MODULE_PLANS, SUBSCRIPTION_PLANS, getPlanLimits, getModulePlans } = require('../src/config/plans');
const superAdminController = require('../src/controllers/superAdminController');
const tenantController = require('../src/controllers/tenantController');

async function runTests() {
  console.log('🧪 Starting Cosmetics & Beauty Plans & Pricing Test Suite...\n');
  await memoryStore.init();

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  // TEST 1: COSMETICS Module Plans Configuration
  console.log('--- TEST SUITE 1: Cosmetics Module Plans Configuration ---');
  const cosmeticsPlans = MODULE_PLANS.COSMETICS;
  assert(Array.isArray(cosmeticsPlans) && cosmeticsPlans.length === 3, 'MODULE_PLANS.COSMETICS has 3 tiers');

  const starter = cosmeticsPlans.find((p) => p.id === 'cosmetics_starter');
  assert(starter !== undefined, 'cosmetics_starter tier exists');
  assert(starter.name === 'Cosmetics Single Outlet', `cosmetics_starter name is "${starter?.name}"`);
  assert(starter.urdu === 'کاسمیٹکس سنگل شاپ پیکج', `cosmetics_starter Urdu is "${starter?.urdu}"`);
  assert(starter.monthlyPrice === 1800, `cosmetics_starter monthly price is Rs. 1,800 (actual: ${starter?.monthlyPrice})`);
  assert(starter.yearlyPrice === 18000, `cosmetics_starter annual price is Rs. 18,000 (actual: ${starter?.yearlyPrice})`);

  const pro = cosmeticsPlans.find((p) => p.id === 'cosmetics_pro');
  assert(pro !== undefined, 'cosmetics_pro tier exists');
  assert(pro.name === 'Cosmetics & Beauty Pro', `cosmetics_pro name is "${pro?.name}"`);
  assert(pro.urdu === 'کاسمیٹکس اینڈ بیوٹی پرو', `cosmetics_pro Urdu is "${pro?.urdu}"`);
  assert(pro.monthlyPrice === 3400, `cosmetics_pro monthly price is Rs. 3,400 (actual: ${pro?.monthlyPrice})`);
  assert(pro.yearlyPrice === 34000, `cosmetics_pro annual price is Rs. 34,000 (actual: ${pro?.yearlyPrice})`);

  const enterprise = cosmeticsPlans.find((p) => p.id === 'cosmetics_enterprise');
  assert(enterprise !== undefined, 'cosmetics_enterprise tier exists');
  assert(enterprise.name === 'Cosmetics Mart & Multi-Branch', `cosmetics_enterprise name is "${enterprise?.name}"`);
  assert(enterprise.urdu === 'کاسمیٹکس مارٹ ملٹی برانچ', `cosmetics_enterprise Urdu is "${enterprise?.urdu}"`);
  assert(enterprise.monthlyPrice === 6000, `cosmetics_enterprise monthly price is Rs. 6,000 (actual: ${enterprise?.monthlyPrice})`);
  assert(enterprise.yearlyPrice === 60000, `cosmetics_enterprise annual price is Rs. 60,000 (actual: ${enterprise?.yearlyPrice})`);

  // TEST 2: Limits Synchronization for Cosmetics Tiers
  console.log('\n--- TEST SUITE 2: Quota & Limit Synchronization ---');
  const starterLimits = getPlanLimits('cosmetics_starter', 'COSMETICS');
  assert(starterLimits.maxProducts === 800, `cosmetics_starter maxProducts is 800 (actual: ${starterLimits.maxProducts})`);

  const proLimits = getPlanLimits('cosmetics_pro', 'COSMETICS');
  assert(proLimits.maxProducts === 4000, `cosmetics_pro maxProducts is 4000 (actual: ${proLimits.maxProducts})`);

  const entLimits = getPlanLimits('cosmetics_enterprise', 'COSMETICS');
  assert(entLimits.maxProducts === 999999, `cosmetics_enterprise maxProducts is unmetered (actual: ${entLimits.maxProducts})`);

  // TEST 3: Super Admin Plans Configuration API
  console.log('\n--- TEST SUITE 3: Super Admin Plans Endpoints ---');
  let getResData = null;
  const mockGetReq = { user: { role: 'SUPER_ADMIN', email: 'web.naveedkhan@gmail.com' } };
  const mockGetRes = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      getResData = data;
      return this;
    },
  };

  await superAdminController.getPlansConfiguration(mockGetReq, mockGetRes);
  assert(mockGetRes.statusCode === 200, `getPlansConfiguration returns 200 (actual: ${mockGetRes.statusCode})`);
  assert(getResData?.success === true, 'getPlansConfiguration returns success: true');
  assert(Boolean(getResData?.plans?.COSMETICS), 'getPlansConfiguration includes COSMETICS plans');

  // Test updating plan configuration
  let putResData = null;
  const mockPutReq = {
    user: { role: 'SUPER_ADMIN', email: 'web.naveedkhan@gmail.com' },
    body: {
      module: 'COSMETICS',
      plans: [
        {
          id: 'cosmetics_starter',
          name: 'Cosmetics Single Outlet',
          urdu: 'کاسمیٹکس سنگل شاپ پیکج',
          monthlyPrice: 1800,
          yearlyPrice: 18000,
          limits: { maxProducts: 850, maxKhataCustomers: 500 },
        },
        {
          id: 'cosmetics_pro',
          name: 'Cosmetics & Beauty Pro',
          urdu: 'کاسمیٹکس اینڈ بیوٹی پرو',
          monthlyPrice: 3400,
          yearlyPrice: 34000,
          limits: { maxProducts: 4500, maxKhataCustomers: 10000 },
        },
        {
          id: 'cosmetics_enterprise',
          name: 'Cosmetics Mart & Multi-Branch',
          urdu: 'کاسمیٹکس مارٹ ملٹی برانچ',
          monthlyPrice: 6000,
          yearlyPrice: 60000,
          limits: { maxProducts: 999999, maxKhataCustomers: 999999 },
        },
      ],
    },
  };
  const mockPutRes = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      putResData = data;
      return this;
    },
  };

  await superAdminController.updatePlansConfiguration(mockPutReq, mockPutRes);
  assert(mockPutRes.statusCode === 200, `updatePlansConfiguration returns 200 (actual: ${mockPutRes.statusCode})`);
  assert(putResData?.success === true, 'updatePlansConfiguration returns success: true');
  assert(MODULE_PLANS.COSMETICS[0].limits.maxProducts === 850, 'MODULE_PLANS updated in memory and synced');

  // TEST 4: Category Presets for Cosmetics in productController
  console.log('\n--- TEST SUITE 4: Product Category Presets for Cosmetics ---');
  const productController = require('../src/controllers/productController');
  let catResData = null;
  const mockCatReq = { user: { tenantId: 'tenant_cosmetics', businessType: 'COSMETICS' }, query: {} };
  const mockCatRes = {
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      catResData = data;
      return this;
    },
  };

  await productController.getCategories(mockCatReq, mockCatRes, (err) => {
    if (err) throw err;
  });
  assert(mockCatRes.statusCode === 200, 'getCategories returns 200');
  const returnedCats = catResData?.categories?.map((c) => c.name || c) || [];
  assert(returnedCats.includes('Makeup'), 'Category "Makeup" included in presets');
  assert(returnedCats.includes('Skincare'), 'Category "Skincare" included in presets');
  assert(returnedCats.includes('Haircare'), 'Category "Haircare" included in presets');
  assert(returnedCats.includes('Fragrances'), 'Category "Fragrances" included in presets');
  assert(returnedCats.includes('Beauty Tools'), 'Category "Beauty Tools" included in presets');

  console.log(`\n========================================`);
  console.log(`Test Results: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal Test Suite Error:', err);
  process.exit(1);
});
