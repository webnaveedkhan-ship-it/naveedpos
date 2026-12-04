const http = require('http');

function makeRequest({ path, method = 'GET', body = null, token = null }) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(payload ? { 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          let data = null;
          try {
            data = JSON.parse(raw);
          } catch {
            data = raw;
          }
          resolve({ status: res.statusCode, data });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

// Or test against memoryStore/controllers directly without server running
const { updatePassword } = require('../src/controllers/authController');
const { resetStaffPassword } = require('../src/controllers/userController');
const memoryStore = require('../src/config/memoryStore');
const bcrypt = require('bcryptjs');

async function runStaffPasswordTests() {
  await memoryStore.init();
  console.log('\n======================================================================');
  console.log('🧪 Running Account & Staff Password Reset Unit & Integration Tests');
  console.log('======================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, desc) {
    if (condition) {
      console.log(`  ✅ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${desc}`);
      failed++;
    }
  }

  // Find a store owner
  const storeOwner = memoryStore.users.find(u => u.role === 'STORE_ADMIN' || u.role === 'STORE_OWNER');
  assert(!!storeOwner, `Found store owner in memory store: ${storeOwner?.email}`);

  // 1. Test updatePassword (Store Owner self password update)
  const mockReq1 = {
    user: storeOwner,
    body: { newPassword: 'NewStoreOwnerPassword123!' }
  };
  let resStatus1 = 200;
  let resData1 = null;
  const mockRes1 = {
    status(s) { resStatus1 = s; return this; },
    json(d) { resData1 = d; return this; }
  };

  await updatePassword(mockReq1, mockRes1);
  assert(resStatus1 === 200 && resData1?.success === true, 'Store owner update password returned success: true');

  // Verify bcrypt hash matches the new password
  const isMatch1 = await bcrypt.compare('NewStoreOwnerPassword123!', storeOwner.password);
  assert(isMatch1 === true, 'Store owner password hashed with bcrypt and matches new password');

  // 2. Test staff password reset
  // Find or create a cashier
  let cashier = memoryStore.users.find(u => u.role === 'CASHIER' && u.tenantId === storeOwner.tenantId);
  if (!cashier) {
    cashier = {
      _id: 'test_cashier_' + Date.now(),
      name: 'Test Cashier',
      email: 'cashier@teststore.com',
      password: await bcrypt.hash('oldPassword123', 10),
      role: 'CASHIER',
      tenantId: storeOwner.tenantId,
      status: 'active'
    };
    memoryStore.users.push(cashier);
  }

  const mockReq2 = {
    user: storeOwner,
    params: { id: cashier._id },
    body: { newPassword: 'CashierResetPassword999!' }
  };
  let resStatus2 = 200;
  let resData2 = null;
  const mockRes2 = {
    status(s) { resStatus2 = s; return this; },
    json(d) { resData2 = d; return this; }
  };

  await resetStaffPassword(mockReq2, mockRes2);
  assert(resStatus2 === 200 && resData2?.success === true, 'Store owner reset staff password returned success: true');

  const isMatch2 = await bcrypt.compare('CashierResetPassword999!', cashier.password);
  assert(isMatch2 === true, 'Cashier password updated with bcrypt hash matching new password');

  // 3. Test short password validation (< 6 chars)
  const mockReq3 = {
    user: storeOwner,
    body: { newPassword: '123' }
  };
  let resStatus3 = 200;
  let resData3 = null;
  const mockRes3 = {
    status(s) { resStatus3 = s; return this; },
    json(d) { resData3 = d; return this; }
  };

  await updatePassword(mockReq3, mockRes3);
  assert(resStatus3 === 400 && resData3?.success === false, 'Password under 6 chars rejected with HTTP 400');

  console.log(`\n======================================================================`);
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`======================================================================\n`);

  if (failed > 0) process.exit(1);
}

runStaffPasswordTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
