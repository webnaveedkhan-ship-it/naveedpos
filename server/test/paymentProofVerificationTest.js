/**
 * Comprehensive Integration Test for Dynamic Plan Payment Proof Verification
 * Tests:
 * 1. Dynamic module plan submission (e.g. footwear_pro, pharmacy_starter)
 * 2. Base64 screenshot proof (Ctrl+V paste simulation)
 * 3. File upload and URL proof support
 * 4. Super Admin review queue with receiptImageUrl / receiptUrl
 * 5. Super Admin approval & license extension
 */
const memoryStore = require('../src/config/memoryStore');
const tenantController = require('../src/controllers/tenantController');

global.useMemoryStore = true;

const runTests = async () => {
  console.log('======================================================================');
  console.log('💳 NaveedPOS: Dynamic Plan & Receipt Proof Verification Test Suite');
  console.log('======================================================================\n');

  await memoryStore.init();
  let passed = 0;
  let failed = 0;

  const assert = (condition, msg) => {
    if (condition) {
      console.log(`  ✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      failed++;
    }
  };

  const createMockReqRes = (body = {}, user = null, params = {}, query = {}, files = null) => {
    const req = { body, user, params, query, files, file: files ? files[0] : null };
    const res = {
      statusCode: 200,
      jsonData: null,
      status: function (code) {
        this.statusCode = code;
        return this;
      },
      json: function (data) {
        this.jsonData = data;
        return this;
      },
    };
    return { req, res };
  };

  // Find a test merchant store user and super admin
  const merchantUser = memoryStore.users.find((u) => u.role === 'STORE_ADMIN' || u.role === 'STORE_OWNER');
  const superAdmin = memoryStore.users.find((u) => u.email === 'web.naveedkhan@gmail.com');

  assert(!!merchantUser, 'Test merchant user exists in store');
  assert(!!superAdmin, 'Super Admin master account web.naveedkhan@gmail.com exists');

  // TEST 1: Submit Payment with Dynamic Industry Plan and Base64 Screenshot (Ctrl+V paste)
  console.log('\n[Test 1] Submit Payment with Industry Plan footwear_pro & Base64 Paste Proof');
  const base64Screenshot = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  const payReqRes1 = createMockReqRes(
    {
      amount: 3500,
      billingCycle: 'monthly',
      paymentMethod: 'JAZZCASH',
      transactionId: 'JC-88229911',
      targetPlan: 'footwear_pro',
      planName: 'Shoe Mart & Boutique Pro',
      receiptImage: base64Screenshot,
    },
    merchantUser
  );

  await tenantController.submitSubscriptionPayment(payReqRes1.req, payReqRes1.res, (err) => console.error(err));
  assert(payReqRes1.res.statusCode === 201, 'Payment proof submitted with HTTP 201');
  assert(payReqRes1.res.jsonData.success === true, 'Success flag is true');
  assert(payReqRes1.res.jsonData.payment.targetPlan === 'footwear_pro', 'targetPlan is footwear_pro');
  assert(payReqRes1.res.jsonData.payment.planName === 'Shoe Mart & Boutique Pro', 'planName recorded');
  assert(payReqRes1.res.jsonData.payment.amount === 3500, 'amount matches exact plan price (3500 PKR)');
  assert(
    payReqRes1.res.jsonData.payment.receiptImageUrl === base64Screenshot ||
    payReqRes1.res.jsonData.payment.receiptUrl === base64Screenshot,
    'Base64 screenshot captured in receiptImageUrl/receiptUrl'
  );

  const payment1 = payReqRes1.res.jsonData.payment;

  // TEST 2: Super Admin Views Review Queue and Validates Proof Image
  console.log('\n[Test 2] Super Admin Verifies Payment in Queue with Proof Image');
  const superQueueReqRes = createMockReqRes({}, superAdmin, {}, { status: 'pending' });
  await tenantController.getSubscriptionPayments(superQueueReqRes.req, superQueueReqRes.res, (err) => console.error(err));

  assert(superQueueReqRes.res.statusCode === 200, 'Super admin payments queue returned HTTP 200');
  const foundQueueItem = superQueueReqRes.res.jsonData.payments.find((p) => p.transactionId === 'JC-88229911');
  assert(!!foundQueueItem, 'Submitted payment found in Super Admin review queue');
  assert(
    !!(foundQueueItem.receiptImageUrl || foundQueueItem.receiptUrl),
    'Review queue item includes receiptImageUrl / receiptUrl for thumbnail & lightbox'
  );
  assert(foundQueueItem.targetPlan === 'footwear_pro', 'Review queue item displays correct plan targetPlan');

  // TEST 3: Super Admin Approves Payment for footwear_pro
  console.log('\n[Test 3] Super Admin Approves footwear_pro Payment');
  const approveReqRes1 = createMockReqRes({}, superAdmin, { id: payment1._id });
  await tenantController.approveSubscriptionPayment(approveReqRes1.req, approveReqRes1.res, (err) => console.error(err));

  assert(approveReqRes1.res.statusCode === 200, 'Payment approved with HTTP 200');
  assert(approveReqRes1.res.jsonData.payment.status === 'approved', 'Payment status updated to approved');
  assert(approveReqRes1.res.jsonData.tenant.plan === 'footwear_pro', 'Tenant plan upgraded to footwear_pro');
  assert(approveReqRes1.res.jsonData.tenant.status === 'active', 'Tenant status is active');

  // TEST 4: Submit Payment with Uploaded Image File (Multipart File)
  console.log('\n[Test 4] Submit Payment with Uploaded File (Multipart upload)');
  const fakeFile = {
    fieldname: 'file',
    originalname: 'bank_transfer_slip.png',
    mimetype: 'image/png',
    buffer: Buffer.from('fake image binary content'),
    size: 2048,
  };

  const payReqRes2 = createMockReqRes(
    {
      amount: 65000,
      billingCycle: 'yearly',
      paymentMethod: 'BANK_TRANSFER',
      transactionId: 'MEZN-99887766',
      targetPlan: 'perfume_enterprise',
      planName: 'Attar Chain & Manufacturer',
    },
    merchantUser,
    {},
    {},
    [fakeFile]
  );

  await tenantController.submitSubscriptionPayment(payReqRes2.req, payReqRes2.res, (err) => console.error(err));
  assert(payReqRes2.res.statusCode === 201, 'Multipart payment submission returned HTTP 201');
  assert(payReqRes2.res.jsonData.payment.amount === 65000, 'Yearly amount (65,000 PKR) recorded');
  assert(
    !!(payReqRes2.res.jsonData.payment.receiptImageUrl || payReqRes2.res.jsonData.payment.receiptUrl),
    'Uploaded file resolved to receiptImageUrl/receiptUrl'
  );

  console.log(`\n======================================================================`);
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`======================================================================\n`);

  if (failed > 0) process.exit(1);
};

runTests();
