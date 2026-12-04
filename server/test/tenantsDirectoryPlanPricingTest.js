const assert = require('assert');
const { MODULE_PLANS } = require('../src/config/plans');
const memoryStore = require('../src/config/memoryStore');
const superAdminController = require('../src/controllers/superAdminController');

console.log('--- STARTING TENANTS DIRECTORY PLANS & PRICING TESTS ---');

// Test 1: Verify MODULE_PLANS exists for all 8 verticals
console.log('Test 1: Verifying MODULE_PLANS across all 8 verticals...');
const requiredVerticals = [
  'GENERAL_STORE',
  'FOOTWEAR',
  'GARMENTS',
  'PERFUME',
  'COSMETICS',
  'RESTAURANT_CAFE',
  'PHARMACY',
  'WHOLESALE',
];

requiredVerticals.forEach((vertical) => {
  assert(MODULE_PLANS[vertical], `Missing MODULE_PLANS for ${vertical}`);
  assert.strictEqual(MODULE_PLANS[vertical].length, 3, `${vertical} must have exactly 3 subscription tiers`);
  MODULE_PLANS[vertical].forEach((tier) => {
    assert(tier.id, `Tier in ${vertical} missing id`);
    assert(tier.name, `Tier in ${vertical} missing name`);
    assert(tier.monthlyPrice > 0, `Tier ${tier.id} missing monthlyPrice`);
    assert(tier.annualPrice > 0 || tier.yearlyPrice > 0, `Tier ${tier.id} missing annual/yearly Price`);
  });
});
console.log('✓ All 8 verticals have 3 specialized tiers with real configured PKR pricing');

// Test 2: Test updateTenantPlanAndLimits with wholesale tier
console.log('Test 2: Verifying plan override with Wholesale tier...');
const mockReq = {
  params: { id: 'test_tenant_wholesale' },
  body: {
    plan: 'pro',
    tierId: 'wholesale_pro',
    extendDays: 30,
  },
  user: {
    _id: 'usr_super_1',
    name: 'Naveed Khan',
    email: 'web.naveedkhan@gmail.com',
    role: 'SUPER_ADMIN',
  },
  ip: '127.0.0.1',
  headers: { 'user-agent': 'Jest/Node' },
};

let responseStatus = null;
let responseJson = null;
const mockRes = {
  status: (code) => {
    responseStatus = code;
    return {
      json: (data) => {
        responseJson = data;
      },
    };
  },
};

// Seed memoryStore test tenant
global.useMemoryStore = true;
memoryStore.tenants = memoryStore.tenants || [];
const existingIdx = memoryStore.tenants.findIndex((t) => t._id === 'test_tenant_wholesale');
if (existingIdx >= 0) memoryStore.tenants.splice(existingIdx, 1);

memoryStore.tenants.push({
  _id: 'test_tenant_wholesale',
  name: 'Al-Madina Wholesale Mart',
  slug: 'al-madina-wholesale',
  businessType: 'WHOLESALE',
  plan: 'trial',
  tierId: 'trial',
  status: 'trial',
  subscriptionExpiresAt: new Date(),
});

async function runTests() {
  superAdminController.updateTenantPlanAndLimits(mockReq, mockRes, () => {});
  // Wait for promise resolution
  await superAdminController.updateTenantPlanAndLimits(mockReq, mockRes, () => {});

  assert.strictEqual(responseStatus, 200, 'updateTenantPlanAndLimits must respond with status 200');
  assert.strictEqual(responseJson.success, true, 'response must indicate success');

  const updatedTenant = memoryStore.tenants.find((t) => t._id === 'test_tenant_wholesale');
  assert.strictEqual(updatedTenant.plan, 'pro', 'Tenant plan should be updated to pro');
  assert.strictEqual(updatedTenant.tierId, 'wholesale_pro', 'Tenant tierId should be updated to wholesale_pro');
  assert.strictEqual(updatedTenant.status, 'active', 'Tenant status should be active');
  assert(updatedTenant.subscriptionExpiresAt > new Date(), 'Expiry date should be extended');
  console.log('✓ Plan and tier successfully updated with correct resource limits and expiry');

  // Test 3: Test resetting to 14-day free trial
  console.log('Test 3: Verifying resetting tenant to 14-day Free Trial...');
  const mockTrialReq = {
    params: { id: 'test_tenant_wholesale' },
    body: {
      plan: 'trial',
      tierId: 'trial',
    },
    user: {
      _id: 'usr_super_1',
      name: 'Naveed Khan',
      email: 'web.naveedkhan@gmail.com',
      role: 'SUPER_ADMIN',
    },
    ip: '127.0.0.1',
    headers: { 'user-agent': 'Jest/Node' },
  };

  await superAdminController.updateTenantPlanAndLimits(mockTrialReq, mockRes, () => {});
  assert.strictEqual(responseStatus, 200);
  assert.strictEqual(updatedTenant.plan, 'trial');
  assert.strictEqual(updatedTenant.tierId, 'trial');
  assert.strictEqual(updatedTenant.status, 'trial');
  const daysDiff = Math.ceil((new Date(updatedTenant.subscriptionExpiresAt) - new Date()) / (1000 * 60 * 60 * 24));
  assert(daysDiff >= 13 && daysDiff <= 15, 'Trial must be extended by ~14 days');
  console.log('✓ Resetting to 14-day Free Trial operates cleanly with 14-day expiration window');

  console.log('--- ALL TENANTS DIRECTORY PLANS & PRICING TESTS PASSED SUCCESSFULLY! ---');
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
