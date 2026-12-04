/**
 * Test Suite: Business-Specific Inventory Categories & Trial/Standard Consistency
 */
const { getCategories, createCategory, seedDummyProducts, INDUSTRY_CATEGORIES } = require('../src/controllers/productController');
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts } = require('../src/config/dummyProducts');

global.useMemoryStore = true;

const runTests = async () => {
  console.log('======================================================================');
  console.log('🧪 Running Business-Specific Categories & Subscription Isolation Tests');
  console.log('======================================================================\n');

  let passed = 0;
  let failed = 0;

  const assert = (condition, name) => {
    if (condition) {
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${name}`);
      failed++;
    }
  };

  // Setup test tenants: Trial Footwear Store & Standard General Store
  const trialFootwearTenant = {
    _id: 'tenant_trial_footwear',
    name: 'Metro Shoes Trial',
    businessType: 'FOOTWEAR',
    plan: 'trial',
    status: 'active',
  };

  const standardGarmentsTenant = {
    _id: 'tenant_std_garments',
    name: 'Al-Karam Boutique',
    businessType: 'GARMENTS',
    plan: 'standard',
    status: 'active',
  };

  const perfumeTenant = {
    _id: 'tenant_perfume',
    name: 'Oud Al-Harmain',
    businessType: 'PERFUME',
    plan: 'standard',
    status: 'active',
  };

  const generalTenant = {
    _id: 'tenant_general',
    name: 'Al-Madina Super Store',
    businessType: 'GENERAL_STORE',
    plan: 'standard',
    status: 'active',
  };

  memoryStore.tenants.push(trialFootwearTenant, standardGarmentsTenant, perfumeTenant, generalTenant);

  // [Test 1] FOOTWEAR Category Scoping
  console.log('[Test 1] Footwear Store Category Scope');
  {
    const req = { user: { tenantId: 'tenant_trial_footwear', businessType: 'FOOTWEAR' }, query: {} };
    let jsonResult = null;
    const res = {
      status: (code) => ({
        json: (data) => { jsonResult = data; return data; }
      })
    };
    await getCategories(req, res, () => {});
    assert(jsonResult.success === true, 'Footwear categories response succeeded');
    assert(jsonResult.businessType === 'FOOTWEAR', 'Resolved businessType is FOOTWEAR');
    assert(jsonResult.categories.includes("Men's Shoes"), 'Contains "Men\'s Shoes"');
    assert(jsonResult.categories.includes("Sandals & Slippers"), 'Contains "Sandals & Slippers"');
    assert(jsonResult.categories.includes("Sneakers & Sports"), 'Contains "Sneakers & Sports"');
    assert(!jsonResult.categories.includes("Beverages"), 'Does NOT contain unrelated "Beverages" category');
  }

  // [Test 2] GARMENTS Category Scoping
  console.log('\n[Test 2] Garments Store Category Scope');
  {
    const req = { user: { tenantId: 'tenant_std_garments', businessType: 'GARMENTS' }, query: {} };
    let jsonResult = null;
    const res = {
      status: () => ({
        json: (data) => { jsonResult = data; return data; }
      })
    };
    await getCategories(req, res, () => {});
    assert(jsonResult.categories.includes("Eastern/Stitched"), 'Contains "Eastern/Stitched"');
    assert(jsonResult.categories.includes("Men's Wear"), 'Contains "Men\'s Wear"');
    assert(jsonResult.categories.includes("Women's Wear"), 'Contains "Women\'s Wear"');
    assert(!jsonResult.categories.includes("Snacks"), 'Does NOT contain "Snacks"');
  }

  // [Test 3] PERFUME Category Scoping
  console.log('\n[Test 3] Perfume Store Category Scope');
  {
    const req = { user: { tenantId: 'tenant_perfume', businessType: 'PERFUME' }, query: {} };
    let jsonResult = null;
    const res = {
      status: () => ({
        json: (data) => { jsonResult = data; return data; }
      })
    };
    await getCategories(req, res, () => {});
    assert(jsonResult.categories.includes("Attar & Oils"), 'Contains "Attar & Oils"');
    assert(jsonResult.categories.includes("Perfumes (EDP/EDT)"), 'Contains "Perfumes (EDP/EDT)"');
    assert(jsonResult.categories.includes("Body Sprays"), 'Contains "Body Sprays"');
    assert(jsonResult.categories.includes("Gift Sets"), 'Contains "Gift Sets"');
    assert(!jsonResult.categories.includes("Cleaning"), 'Does NOT contain "Cleaning"');
  }

  // [Test 4] GENERAL_STORE Category Scoping
  console.log('\n[Test 4] General Store / Supermarket Category Scope');
  {
    const req = { user: { tenantId: 'tenant_general', businessType: 'GENERAL_STORE' }, query: {} };
    let jsonResult = null;
    const res = {
      status: () => ({
        json: (data) => { jsonResult = data; return data; }
      })
    };
    await getCategories(req, res, () => {});
    assert(jsonResult.categories.includes("Groceries"), 'Contains "Groceries"');
    assert(jsonResult.categories.includes("Beverages"), 'Contains "Beverages"');
    assert(jsonResult.categories.includes("Dairy"), 'Contains "Dairy"');
    assert(jsonResult.categories.includes("Personal Care"), 'Contains "Personal Care"');
    assert(jsonResult.categories.includes("Snacks"), 'Contains "Snacks"');
    assert(jsonResult.categories.includes("Household"), 'Contains "Household"');
    assert(jsonResult.categories.includes("Cleaning"), 'Contains "Cleaning"');
  }

  // [Test 5] Custom Category Creation & Scoped Isolation
  console.log('\n[Test 5] Custom Category Creation & Tenant Isolation');
  {
    const req = {
      user: { tenantId: 'tenant_trial_footwear', businessType: 'FOOTWEAR' },
      body: { name: 'Handmade Khussa', color: '#10b981' }
    };
    let jsonResult = null;
    let statusCode = null;
    const res = {
      status: (code) => {
        statusCode = code;
        return {
          json: (data) => { jsonResult = data; return data; }
        };
      }
    };
    await createCategory(req, res, () => {});
    assert(statusCode === 201, 'Custom category created with HTTP 201');
    assert(jsonResult.category.name === 'Handmade Khussa', 'Custom category name recorded correctly');

    // Retrieve categories for this tenant - should contain the custom category
    const getReq = { user: { tenantId: 'tenant_trial_footwear', businessType: 'FOOTWEAR' }, query: {} };
    let getResult = null;
    const getRes = {
      status: () => ({ json: (data) => { getResult = data; } })
    };
    await getCategories(getReq, getRes, () => {});
    assert(getResult.categories.includes('Handmade Khussa'), 'Footwear categories includes custom category "Handmade Khussa"');

    // Verify other tenant (e.g. Garments) does NOT see this Footwear custom category
    const otherReq = { user: { tenantId: 'tenant_std_garments', businessType: 'GARMENTS' }, query: {} };
    let otherResult = null;
    const otherRes = {
      status: () => ({ json: (data) => { otherResult = data; } })
    };
    await getCategories(otherReq, otherRes, () => {});
    assert(!otherResult.categories.includes('Handmade Khussa'), 'Isolated: Garments store does NOT see Footwear custom category');
  }

  // [Test 6] 14-Day Free Trial to Standard Plan Data Consistency
  console.log('\n[Test 6] 14-Day Free Trial to Standard Plan Data Consistency');
  {
    // Simulate upgrading trial store to standard plan
    trialFootwearTenant.plan = 'standard';

    // Verify categories and custom categories remain unchanged and accessible
    const req = { user: { tenantId: 'tenant_trial_footwear', businessType: 'FOOTWEAR' }, query: {} };
    let jsonResult = null;
    const res = {
      status: () => ({ json: (data) => { jsonResult = data; } })
    };
    await getCategories(req, res, () => {});
    assert(jsonResult.categories.includes("Men's Shoes"), 'Standard plan retains standard footwear categories');
    assert(jsonResult.categories.includes('Handmade Khussa'), 'Standard plan retains custom categories created during 14-Day Trial');
  }

  // [Test 7] Seeding Demo Products Tailored to Business Type
  console.log('\n[Test 7] Seeding Demo Products Tailored to Business Type');
  {
    const dummyFootwear = getDummyProducts('tenant_trial_footwear', 'FOOTWEAR');
    assert(dummyFootwear.length > 0, 'Footwear products generated');
    const categoriesUsed = new Set(dummyFootwear.map(p => p.category));
    assert(categoriesUsed.has("Men's Shoes"), 'Demo footwear contains "Men\'s Shoes"');
    assert(categoriesUsed.has("Sandals & Slippers"), 'Demo footwear contains "Sandals & Slippers"');
    assert(!categoriesUsed.has("Beverages"), 'Demo footwear does not contain beverages');

    const dummyPerfume = getDummyProducts('tenant_perfume', 'PERFUME');
    const perfumeCats = new Set(dummyPerfume.map(p => p.category));
    assert(perfumeCats.has("Attar & Oils"), 'Demo perfume contains "Attar & Oils"');
    assert(perfumeCats.has("Perfumes (EDP/EDT)"), 'Demo perfume contains "Perfumes (EDP/EDT)"');
  }

  console.log('\n======================================================================');
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================================\n');

  if (failed > 0) process.exit(1);
};

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
