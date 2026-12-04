/**
 * Verification test for NaveedPOS Subscription & SaaS Billing Workflows
 */
global.useMemoryStore = true;
const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const {
  getMyTenantBilling,
  submitSubscriptionPayment,
  approveSubscriptionPayment,
} = require('../src/controllers/tenantController');
const {
  quickExtendSubscription,
  updateTenantPlanAndLimits,
  getPaymentQueue,
} = require('../src/controllers/superAdminController');
const { login } = require('../src/controllers/authController');

async function runSubscriptionTests() {
  console.log('--- STARTING COMPREHENSIVE SUBSCRIPTION WORKFLOW TESTS ---');
  await memoryStore.init();

  // TEST 1: getMyTenantBilling for Store Admin
  console.log('\nTest 1: Store Admin fetches their own subscription billing...');
  let billingData = null;
  const storeReq = {
    user: {
      _id: 'usr_admin_1',
      role: 'STORE_OWNER',
      tenantId: 'tenant_1',
      name: 'Tahir',
    },
  };
  const storeRes = {
    status: (code) => {
      assert.strictEqual(code, 200, `Expected 200, got ${code}`);
      return storeRes;
    },
    json: (data) => {
      billingData = data;
      return data;
    },
  };
  await getMyTenantBilling(storeReq, storeRes, (err) => { if (err) throw err; });
  assert(billingData && billingData.success, 'Billing response must be success: true');
  assert(billingData.billing, 'Billing details must be present');
  assert.strictEqual(billingData.billing.isExpired, false, 'Store must not be marked expired');
  assert(billingData.billing.daysRemaining > 0, 'Days remaining must be > 0');
  console.log(`  ✓ Store: ${billingData.billing.storeName} | Plan: ${billingData.billing.plan} | Days left: ${billingData.billing.daysRemaining}`);

  // TEST 2: getMyTenantBilling for Super Admin (tenantId is null)
  console.log('\nTest 2: Super Admin visits billing without tenantId (must not fail with 403)...');
  let superBillingData = null;
  const superReq = {
    user: {
      _id: 'usr_super_1',
      role: 'SUPER_ADMIN',
      email: 'web.naveedkhan@gmail.com',
      tenantId: null,
    },
    headers: {},
    query: {},
  };
  const superRes = {
    status: (code) => {
      assert.strictEqual(code, 200, `Expected 200 for Super Admin billing inspection, got ${code}`);
      return superRes;
    },
    json: (data) => {
      superBillingData = data;
      return data;
    },
  };
  await getMyTenantBilling(superReq, superRes, (err) => { if (err) throw err; });
  assert(superBillingData && superBillingData.success, 'Super Admin billing response must succeed');
  assert(superBillingData.billing, 'Super Admin billing payload must be populated');
  console.log(`  ✓ Super Admin resolved store context cleanly: ${superBillingData.billing.storeName}`);

  // TEST 3: Submit proof of subscription payment
  console.log('\nTest 3: Store Admin submits subscription renewal proof...');
  let submitResData = null;
  const testTid = `TXN_TEST_${Date.now()}`;
  const payReq = {
    user: {
      _id: 'usr_admin_1',
      role: 'STORE_OWNER',
      tenantId: 'tenant_1',
      name: 'Tahir',
    },
    body: {
      amount: 3500,
      billingCycle: 'monthly',
      paymentMethod: 'JAZZCASH',
      transactionId: testTid,
      targetPlan: 'pro',
      planName: 'Shoe Mart & Boutique Pro',
    },
  };
  const payRes = {
    status: (code) => {
      assert.strictEqual(code, 201, `Expected 201 Created for payment proof, got ${code}`);
      return payRes;
    },
    json: (data) => {
      submitResData = data;
      return data;
    },
  };
  await submitSubscriptionPayment(payReq, payRes, (err) => { if (err) throw err; });
  assert(submitResData && submitResData.success, 'Payment submission must succeed');
  assert(submitResData.payment, 'Payment object must be returned');
  const submittedPaymentId = submitResData.payment._id;
  console.log(`  ✓ Submitted subscription proof: ${submittedPaymentId} (TID: ${testTid})`);

  // TEST 4: Super Admin quick extends subscription (+30 days)
  console.log('\nTest 4: Super Admin extends subscription by +30 days...');
  let extendResData = null;
  const extReq = {
    params: { id: 'tenant_1' },
    body: { days: 30 },
    user: { role: 'SUPER_ADMIN' },
  };
  const extRes = {
    status: (code) => {
      assert.strictEqual(code, 200, `Expected 200, got ${code}`);
      return extRes;
    },
    json: (data) => {
      extendResData = data;
      return data;
    },
  };
  await quickExtendSubscription(extReq, extRes, (err) => { if (err) throw err; });
  assert(extendResData && extendResData.success, 'Quick extend must succeed');
  console.log(`  ✓ ${extendResData.message}`);

  // TEST 5: Super Admin updates plan and limits
  console.log('\nTest 5: Super Admin updates plan and limits...');
  let planResData = null;
  const planReq = {
    params: { id: 'tenant_1' },
    body: {
      plan: 'pro',
      tierId: 'footwear_pro',
      customLimits: { maxProducts: 5000, maxKhataCustomers: 10000 },
      extendDays: 60,
    },
    user: { role: 'SUPER_ADMIN' },
  };
  const planRes = {
    status: (code) => {
      assert.strictEqual(code, 200, `Expected 200, got ${code}`);
      return planRes;
    },
    json: (data) => {
      planResData = data;
      return data;
    },
  };
  await updateTenantPlanAndLimits(planReq, planRes, (err) => { if (err) throw err; });
  assert(planResData && planResData.success, 'Plan update must succeed');
  console.log(`  ✓ Tenant plan updated to '${planResData.tenant.plan}' with maxProducts: ${planResData.tenant.planLimits.maxProducts}`);

  // TEST 6: Store login succeeds without subscription lock
  console.log('\nTest 6: Store owner logs in (verifying zero SUBSCRIPTION_LOCKED error)...');
  let loginResData = null;
  const loginReq = {
    body: {
      identifier: 'admin@naveedpos.com',
      password: 'admin123',
    },
  };
  const loginRes = {
    status: (code) => {
      assert.strictEqual(code, 200, `Expected 200 OK for store login, got ${code}`);
      return loginRes;
    },
    json: (data) => {
      loginResData = data;
      return data;
    },
  };
  await login(loginReq, loginRes, (err) => { if (err) throw err; });
  assert(loginResData && loginResData.success, 'Login must succeed');
  assert(loginResData.token, 'Token must be issued');
  console.log(`  ✓ Logged in as '${loginResData.user.name}' (${loginResData.user.storeName}) with plan: ${loginResData.user.tenantPlan}`);

  console.log('\n--- ALL COMPREHENSIVE SUBSCRIPTION WORKFLOW TESTS PASSED! ---');
}

runSubscriptionTests().catch((err) => {
  console.error('Subscription Test Failed:', err);
  process.exit(1);
});
