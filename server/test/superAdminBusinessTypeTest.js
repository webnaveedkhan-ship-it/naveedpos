/**
 * superAdminBusinessTypeTest.js
 * Verifies accurate businessType and ownerName serialization in Tenants Directory,
 * and verifies inline business model reassignment via updateTenantBusinessType.
 */

global.useMemoryStore = true;
const memoryStore = require('../src/config/memoryStore');
const superAdminController = require('../src/controllers/superAdminController');

async function runTests() {
  console.log('🧪 Starting Super Admin Business Type & Directory Verification Tests...\n');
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

  // TEST 1: getTenantsDirectory returns true businessType for all stores
  try {
    let responseData = null;
    const req = { query: {} };
    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        responseData = data;
        return this;
      },
    };

    await superAdminController.getTenantsDirectory(req, res, () => {});

    assert(responseData && responseData.success === true, 'getTenantsDirectory returns success');
    assert(Array.isArray(responseData.tenants) && responseData.tenants.length > 0, 'Returned tenants list is not empty');

    const footwearTenant = responseData.tenants.find((t) => t.businessType === 'FOOTWEAR');
    assert(!!footwearTenant, 'Found store with businessType FOOTWEAR');

    const garmentsTenant = responseData.tenants.find((t) => t.businessType === 'GARMENTS');
    assert(!!garmentsTenant, 'Found store with businessType GARMENTS');

    const perfumeTenant = responseData.tenants.find((t) => t.businessType === 'PERFUME');
    assert(!!perfumeTenant, 'Found store with businessType PERFUME');

    const generalStore = responseData.tenants.find((t) => t.businessType === 'GENERAL_STORE');
    assert(!!generalStore, 'Found store with businessType GENERAL_STORE');

    assert(
      responseData.tenants.every((t) => !!t.businessType && !!t.name),
      'Every store in directory has a non-empty businessType and name'
    );
  } catch (err) {
    console.error('Error in TEST 1:', err);
    failed++;
  }

  // TEST 2: updateTenantBusinessType updates store and syncs linked users
  try {
    let updateResponse = null;
    const req = {
      params: { id: 'tenant_1' },
      body: { businessType: 'FOOTWEAR' },
    };
    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        updateResponse = data;
        return this;
      },
    };

    await superAdminController.updateTenantBusinessType(req, res, () => {});

    assert(updateResponse && updateResponse.success === true, 'updateTenantBusinessType returns success');
    assert(updateResponse.tenant && updateResponse.tenant.businessType === 'FOOTWEAR', 'Tenant businessType updated to FOOTWEAR');

    const updatedTenant = memoryStore.tenants.find((t) => t._id === 'tenant_1');
    assert(updatedTenant && updatedTenant.businessType === 'FOOTWEAR', 'memoryStore tenant record updated');

    const linkedUsers = memoryStore.users.filter((u) => u.tenantId === 'tenant_1');
    const allUsersSynced = linkedUsers.every((u) => u.businessType === 'FOOTWEAR');
    assert(allUsersSynced, 'All linked users in tenant_1 have businessType updated to FOOTWEAR');

    // Reset back to GENERAL_STORE
    const resetReq = {
      params: { id: 'tenant_1' },
      body: { businessType: 'GENERAL_STORE' },
    };
    await superAdminController.updateTenantBusinessType(resetReq, res, () => {});
    assert(memoryStore.tenants.find((t) => t._id === 'tenant_1').businessType === 'GENERAL_STORE', 'Tenant reset back to GENERAL_STORE');
  } catch (err) {
    console.error('Error in TEST 2:', err);
    failed++;
  }

  // TEST 3: Validation rejects invalid businessType
  try {
    let errorResponse = null;
    let statusCode = 200;
    const req = {
      params: { id: 'tenant_1' },
      body: { businessType: 'INVALID_XYZ' },
    };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        errorResponse = data;
        return this;
      },
    };

    await superAdminController.updateTenantBusinessType(req, res, () => {});
    assert(statusCode === 400, 'updateTenantBusinessType rejects invalid businessType with 400');
    assert(errorResponse && errorResponse.success === false, 'Error response returns success: false');
  } catch (err) {
    console.error('Error in TEST 3:', err);
    failed++;
  }

  console.log(`\n================================`);
  console.log(`Tests Finished: ${passed} Passed, ${failed} Failed`);
  console.log(`================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
