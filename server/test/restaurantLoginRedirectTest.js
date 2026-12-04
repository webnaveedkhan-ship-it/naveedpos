const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const authController = require('../src/controllers/authController');

console.log('🧪 Starting Restaurant Login & Demo Routing Verification Test...\n');

let passed = 0;
let failed = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${desc}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${desc}`);
    console.error(`     Error: ${err.message}`);
    failed++;
  }
}

async function runTests() {
  await memoryStore.init();
  global.useMemoryStore = true;

  const mockLogin = async (identifier, password, bType) => {
    let capturedData = null;
    let capturedStatus = 200;
    const req = {
      body: { email: identifier, password, businessType: bType },
      headers: {}
    };
    const res = {
      status(code) { capturedStatus = code; return this; },
      json(data) { capturedData = data; return this; },
      cookie() {}
    };
    await authController.login(req, res, (err) => {
      if (err) throw err;
    });
    return { status: capturedStatus, data: capturedData };
  };

  // Test 1: Demo Restaurant / Cafe login returns STORE_OWNER
  console.log('--- SUITE 1: RESTAURANT_CAFE Store Owner Identity & Role Verification ---');
  const res1 = await mockLogin('cafe@naveedpos.com', 'admin123', 'RESTAURANT_CAFE');
  const user1 = res1.data.user;

  it('cafe@naveedpos.com login succeeds with HTTP 200', () => {
    assert.strictEqual(res1.status, 200);
    assert.strictEqual(res1.data.success, true);
  });

  it('cafe@naveedpos.com user role is strictly STORE_OWNER', () => {
    assert.strictEqual(user1.role, 'STORE_OWNER');
    assert.notStrictEqual(user1.role, 'SUPER_ADMIN');
    assert.notStrictEqual(user1.role, 'STORE_ADMIN');
  });

  it('cafe@naveedpos.com user businessType is RESTAURANT_CAFE', () => {
    assert.strictEqual(user1.businessType, 'RESTAURANT_CAFE');
  });

  it('cafe@naveedpos.com user is linked to tenant_restaurant_1', () => {
    assert.strictEqual(user1.tenantId, 'tenant_restaurant_1');
    assert.strictEqual(user1.storeName, 'Lahori Shinwari Karahi & Cafe');
  });

  // Test 2: Post-Login Redirect Logic simulation
  console.log('\n--- SUITE 2: Post-Login Redirect Simulation ---');

  const simulatePostLoginRedirect = (user, activeTab = 'login') => {
    const role = (user.role || '').toUpperCase();
    const email = (user.email || '').toLowerCase();
    const isMasterSuperAdmin =
      (email === 'web.naveedkhan@gmail.com' || email === 'naveed@naveedpos.com') &&
      (role === 'SUPER_ADMIN' || role === 'SUPERADMIN') &&
      !user.tenantId &&
      user.businessType !== 'RESTAURANT_CAFE';

    if (isMasterSuperAdmin && activeTab === 'superadmin') {
      return '/super-admin';
    }
    return '/dashboard';
  };

  it('Demo Restaurant account routes to /dashboard, NEVER /super-admin', () => {
    const destination = simulatePostLoginRedirect(user1, 'login');
    assert.strictEqual(destination, '/dashboard');
  });

  it('Alias "cafe" login routes to /dashboard', async () => {
    const resAlias = await mockLogin('cafe', 'admin123', 'RESTAURANT_CAFE');
    const destination = simulatePostLoginRedirect(resAlias.data.user, 'login');
    assert.strictEqual(destination, '/dashboard');
  });

  it('Alias "restaurant" login routes to /dashboard', async () => {
    const resAlias = await mockLogin('restaurant', 'admin123', 'RESTAURANT_CAFE');
    const destination = simulatePostLoginRedirect(resAlias.data.user, 'login');
    assert.strictEqual(destination, '/dashboard');
  });

  // Test 3: Protected Route Access Guard simulation
  console.log('\n--- SUITE 3: Protected Route Access Guard Simulation ---');

  const simulateProtectedRoute = (user, allowedRoles, requestedRoute) => {
    const effectiveRole = (user?.role || '').toUpperCase();
    const effectiveEmail = (user?.email || '').toLowerCase();
    const isSuperAdmin =
      (effectiveEmail === 'web.naveedkhan@gmail.com' || effectiveEmail === 'naveed@naveedpos.com') &&
      (effectiveRole === 'SUPER_ADMIN' || effectiveRole === 'SUPERADMIN') &&
      !user?.tenantId &&
      user?.businessType !== 'RESTAURANT_CAFE';

    // 1. Super Admin route requested
    if (allowedRoles.includes('SUPER_ADMIN')) {
      if (!isSuperAdmin) {
        return '/dashboard'; // Redirect store user away from /super-admin
      }
      return requestedRoute;
    }

    // 2. Store route requested by Super Admin
    if (isSuperAdmin) {
      return '/super-admin';
    }

    return requestedRoute;
  };

  it('RESTAURANT_CAFE user accessing /dashboard is granted access', () => {
    const route = simulateProtectedRoute(user1, ['STORE_OWNER', 'CASHIER'], '/dashboard');
    assert.strictEqual(route, '/dashboard');
  });

  it('RESTAURANT_CAFE user attempting to access /super-admin is deflected to /dashboard', () => {
    const route = simulateProtectedRoute(user1, ['SUPER_ADMIN'], '/super-admin');
    assert.strictEqual(route, '/dashboard');
  });

  const superAdminUser = {
    role: 'SUPER_ADMIN',
    email: 'web.naveedkhan@gmail.com',
    tenantId: null
  };

  it('Master Super Admin accessing /super-admin is granted access', () => {
    const route = simulateProtectedRoute(superAdminUser, ['SUPER_ADMIN'], '/super-admin');
    assert.strictEqual(route, '/super-admin');
  });

  it('Master Super Admin visiting /dashboard is redirected to /super-admin', () => {
    const route = simulateProtectedRoute(superAdminUser, ['STORE_OWNER', 'CASHIER'], '/dashboard');
    assert.strictEqual(route, '/super-admin');
  });

  console.log(`\n======================================================`);
  console.log(`📊 Test Summary: ${passed} PASSED, ${failed} FAILED`);
  console.log(`======================================================\n`);

  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
