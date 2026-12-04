const assert = require('assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

global.useMemoryStore = true;
process.env.NODE_ENV = 'test';
process.env.ADMIN_EMAIL = 'web.naveedkhan@gmail.com';
process.env.ADMIN_PASSWORD = 'admin123';
process.env.JWT_SECRET = 'naveedpos_super_secret_jwt_key_2026_production';
process.env.ENFORCE_SUPERADMIN_OTP = 'true';

const memoryStore = require('../src/config/memoryStore');
const superAdminController = require('../src/controllers/superAdminController');
const authController = require('../src/controllers/authController');
const { superAdminOnly } = require('../src/middleware/authMiddleware');

let testsPassed = 0;
let testsFailed = 0;

function pass(desc) {
  testsPassed++;
  console.log(`  ✅ PASS: ${desc}`);
}

function fail(desc, err) {
  testsFailed++;
  console.error(`  ❌ FAIL: ${desc}`);
  console.error(err);
}

const mockResponse = () => {
  const res = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
    cookie(name, val, options) {
      this.headers[name] = val;
      return this;
    },
  };
  return res;
};

async function runTests() {
  console.log('\n======================================================================');
  console.log('🚀 NaveedPOS: Super Admin Store Provisioning & Direct Sign-In Suite');
  console.log('======================================================================\n');

  await memoryStore.init();

  // Test 1: Super Admin Provisions New Store (Footwear)
  console.log('[Test 1] Super Admin creates Client Store & Login Credentials');
  const provisionReq = {
    user: {
      _id: 'usr_super_1',
      name: 'Naveed Khan',
      email: 'web.naveedkhan@gmail.com',
      role: 'SUPER_ADMIN',
    },
    body: {
      name: 'Elegance Footwear Lahore',
      ownerName: 'Tariq Mehmood',
      ownerEmail: 'tariq@elegancefootwear.pk',
      ownerPassword: 'TariqPassword@2026',
      phone: '0321-4567890',
      city: 'Lahore',
      businessType: 'FOOTWEAR',
      plan: 'standard',
      subscriptionMonths: 12,
    },
  };

  const provisionRes = mockResponse();
  await superAdminController.createTenant(provisionReq, provisionRes, (err) => {
    if (err) throw err;
  });

  try {
    assert.strictEqual(provisionRes.statusCode, 201, 'Status code should be 201');
    assert.strictEqual(provisionRes.data.success, true, 'Response should indicate success');
    pass('Super Admin endpoint returned HTTP 201 Created');

    assert.ok(provisionRes.data.tenant, 'Tenant record returned');
    assert.strictEqual(provisionRes.data.tenant.name, 'Elegance Footwear Lahore');
    assert.strictEqual(provisionRes.data.tenant.businessType, 'FOOTWEAR');
    pass('Tenant record created with exact storeName and FOOTWEAR businessType');

    assert.ok(provisionRes.data.user, 'User record returned');
    assert.strictEqual(provisionRes.data.user.email, 'tariq@elegancefootwear.pk');
    assert.strictEqual(provisionRes.data.user.role, 'STORE_OWNER');
    assert.strictEqual(provisionRes.data.user.isActive, true);
    assert.strictEqual(provisionRes.data.user.businessType, 'FOOTWEAR');
    pass('User record linked with role STORE_OWNER, isActive: true, and FOOTWEAR businessType');

    assert.ok(provisionRes.data.credentials, 'Credentials confirmation returned');
    assert.strictEqual(provisionRes.data.credentials.email, 'tariq@elegancefootwear.pk');
    assert.strictEqual(provisionRes.data.credentials.password, 'TariqPassword@2026');
    assert.strictEqual(provisionRes.data.credentials.storeName, 'Elegance Footwear Lahore');
    pass('Clean credentials object returned for 1-tap Copy Email & Password');
  } catch (e) {
    fail('Provisioning check failed', e);
  }

  // Test 2: Verify Password in memoryStore is properly hashed with bcrypt (and not plain text)
  console.log('\n[Test 2] Password Storage & Bcrypt Verification');
  try {
    const storedUser = memoryStore.users.find((u) => u.email === 'tariq@elegancefootwear.pk');
    assert.ok(storedUser, 'User found in memory store');
    assert.notStrictEqual(storedUser.password, 'TariqPassword@2026', 'Password must NOT be plain text');
    assert.ok(/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(storedUser.password), 'Password must be valid bcrypt hash');
    const matches = await bcrypt.compare('TariqPassword@2026', storedUser.password);
    assert.strictEqual(matches, true, 'Bcrypt compare must verify entered password');
    pass('Password hashed safely with single bcrypt round (never plain text or double-hashed)');
  } catch (e) {
    fail('Password hash check failed', e);
  }

  // Test 3: Direct Client Sign-In with Provisioned Credentials
  console.log('\n[Test 3] Direct Client Sign-In via POST /api/auth/login');
  const loginReq = {
    body: {
      email: 'tariq@elegancefootwear.pk',
      password: 'TariqPassword@2026',
    },
  };
  const loginRes = mockResponse();
  await authController.login(loginReq, loginRes, (err) => {
    if (err) throw err;
  });

  try {
    assert.strictEqual(loginRes.statusCode, 200, 'Login should succeed with HTTP 200');
    assert.strictEqual(loginRes.data.success, true, 'Login response success: true');
    assert.ok(loginRes.data.token, 'JWT token returned');
    assert.strictEqual(loginRes.data.requireOtp, undefined, 'Client store owner must NOT be gated by Super Admin OTP');

    const user = loginRes.data.user;
    assert.ok(user, 'User payload returned');
    assert.strictEqual(user.email, 'tariq@elegancefootwear.pk');
    assert.strictEqual(user.role, 'STORE_OWNER');
    assert.strictEqual(user.storeName, 'Elegance Footwear Lahore');
    assert.strictEqual(user.businessType, 'FOOTWEAR');
    assert.ok(user.tenantId, 'Valid tenantId assigned');
    pass('Login response populated with token, role: STORE_OWNER, storeName, and businessType: FOOTWEAR');
  } catch (e) {
    fail('Client login verification failed', e);
  }

  // Test 4: Mobile Number Direct Sign-In
  console.log('\n[Test 4] Mobile Number Direct Sign-In');
  const mobileLoginReq = {
    body: {
      identifier: '03214567890',
      password: 'TariqPassword@2026',
    },
  };
  const mobileLoginRes = mockResponse();
  await authController.login(mobileLoginReq, mobileLoginRes, (err) => {
    if (err) throw err;
  });

  try {
    assert.strictEqual(mobileLoginRes.statusCode, 200);
    assert.strictEqual(mobileLoginRes.data.user.email, 'tariq@elegancefootwear.pk');
    pass('Client login via mobile phone number (03214567890) resolves and signs in seamlessly');
  } catch (e) {
    fail('Mobile login failed', e);
  }

  // Test 5: Verify Starter Footwear Inventory Pre-Seeded
  console.log('\n[Test 5] Starter Products Verification');
  try {
    const products = memoryStore.products.filter((p) => p.tenantId === provisionRes.data.tenant._id);
    assert.ok(products.length > 0, 'Products should be pre-seeded');
    const allFootwear = products.every((p) => p.businessType === 'FOOTWEAR');
    assert.strictEqual(allFootwear, true, 'All starter products must match FOOTWEAR businessType');
    pass(`Store starter inventory pre-seeded with ${products.length} footwear products`);
  } catch (e) {
    fail('Starter inventory check failed', e);
  }

  // Test 6: Strict Isolation Guard (Client Store Owner CANNOT access Super Admin)
  console.log('\n[Test 6] Security Guard: Client Store Owner Blocked from Super Admin');
  let guardPassed = false;
  const storeOwnerReq = {
    user: {
      _id: 'usr_tariq_1',
      email: 'tariq@elegancefootwear.pk',
      role: 'STORE_OWNER',
      tenantId: 'tenant_123',
    },
  };
  const guardRes = mockResponse();
  superAdminOnly(storeOwnerReq, guardRes, () => {
    guardPassed = true;
  });

  try {
    assert.strictEqual(guardRes.statusCode, 403, 'Must return HTTP 403 Forbidden');
    assert.strictEqual(guardPassed, false, 'Next middleware must not be called');
    pass('Client store owner strictly blocked with HTTP 403 from Super Admin platform access');
  } catch (e) {
    fail('Security guard test failed', e);
  }

  console.log('\n======================================================================');
  console.log(`🎉 TEST SUITE COMPLETE: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('======================================================================\n');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests();
