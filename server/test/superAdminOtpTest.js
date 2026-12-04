global.useMemoryStore = true;
process.env.NODE_ENV = 'test';

const { login, verifyOtp, resendOtp } = require('../src/controllers/authController');
const { createTenant } = require('../src/controllers/superAdminController');
const { superAdminOnly } = require('../src/middleware/authMiddleware');
const memoryStore = require('../src/config/memoryStore');
const bcrypt = require('bcryptjs');

async function runSuperAdminOtpTests() {
  await memoryStore.init();

  console.log('\n======================================================================');
  console.log('🛡️  NaveedPOS: Super Admin Exclusive Lock & OTP Security Test Suite');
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

  const mockNext = (err) => {
    if (err) console.error('Next error:', err);
  };

  // 1. Verify Super Admin Master Account in memoryStore
  const superAdmin = memoryStore.users.find(
    (u) => u.email === 'web.naveedkhan@gmail.com' && u.role === 'SUPER_ADMIN'
  );
  assert(!!superAdmin, 'Super Admin master account web.naveedkhan@gmail.com exists in memory store');

  // Ensure password hash is set to 'admin123'
  superAdmin.password = await bcrypt.hash('admin123', 10);

  // 2. Test Super Admin Login -> Must trigger OTP dispatch (requireOtp: true)
  let resStatus = 200;
  let resData = null;
  const mockRes = {
    status(s) {
      resStatus = s;
      return this;
    },
    json(d) {
      resData = d;
      return this;
    },
  };

  await login(
    {
      body: {
        email: 'web.naveedkhan@gmail.com',
        password: 'admin123',
      },
    },
    mockRes,
    mockNext
  );

  assert(resStatus === 200, 'Super admin login returns HTTP 200');
  assert(resData?.requireOtp === true, 'Super admin login strictly requires 2-factor OTP verification');
  assert(!!resData?.otpToken, 'Super admin login returns session-bound otpToken');
  assert(!!resData?.devOtp && resData.devOtp.length === 6, `Console dev OTP available for localhost testing: [ ${resData?.devOtp} ]`);

  const initialOtpToken = resData.otpToken;
  const validDevOtp = resData.devOtp;

  // 3. Test Invalid OTP Verification -> Must return HTTP 400
  let verifyStatus1 = 200;
  let verifyData1 = null;
  const mockVerifyRes1 = {
    status(s) {
      verifyStatus1 = s;
      return this;
    },
    json(d) {
      verifyData1 = d;
      return this;
    },
  };

  await verifyOtp(
    {
      body: {
        email: 'web.naveedkhan@gmail.com',
        otp: '000000',
        otpToken: initialOtpToken,
      },
    },
    mockVerifyRes1,
    mockNext
  );

  assert(verifyStatus1 === 400, 'Incorrect OTP code is rejected with HTTP 400');
  assert(verifyData1?.success === false, 'Invalid OTP returns success: false');

  // 4. Test Valid OTP Verification -> Must return HTTP 200 + JWT Token + SUPER_ADMIN role
  let verifyStatus2 = 200;
  let verifyData2 = null;
  const mockVerifyRes2 = {
    status(s) {
      verifyStatus2 = s;
      return this;
    },
    json(d) {
      verifyData2 = d;
      return this;
    },
    cookie() {
      return this;
    },
  };

  await verifyOtp(
    {
      body: {
        email: 'web.naveedkhan@gmail.com',
        otp: validDevOtp,
        otpToken: initialOtpToken,
      },
    },
    mockVerifyRes2,
    mockNext
  );

  assert(verifyStatus2 === 200, 'Valid OTP verification returns HTTP 200');
  assert(verifyData2?.success === true, 'Valid OTP verification returns success: true');
  assert(!!verifyData2?.token, 'Valid OTP verification returns signed JWT platform token');
  assert(verifyData2?.user?.role === 'SUPER_ADMIN', 'Authenticated session user role is strictly SUPER_ADMIN');
  assert(verifyData2?.user?.email === 'web.naveedkhan@gmail.com', 'Authenticated session email is web.naveedkhan@gmail.com');

  // 5. Test Resend OTP
  let resendStatus = 200;
  let resendData = null;
  const mockResendRes = {
    status(s) {
      resendStatus = s;
      return this;
    },
    json(d) {
      resendData = d;
      return this;
    },
  };

  // First trigger another login to get a fresh OTP state
  await login(
    {
      body: {
        email: 'web.naveedkhan@gmail.com',
        password: 'admin123',
      },
    },
    mockRes,
    mockNext
  );

  await resendOtp(
    {
      body: {
        email: 'web.naveedkhan@gmail.com',
        otpToken: resData.otpToken,
      },
    },
    mockResendRes,
    mockNext
  );

  assert(resendStatus === 200, 'Resend OTP endpoint returns HTTP 200');
  assert(resendData?.success === true, 'Resend OTP endpoint returns success: true');
  assert(!!resendData?.otpToken, 'Resend OTP returns fresh otpToken');
  assert(!!resendData?.devOtp, `Fresh OTP dispatched: [ ${resendData?.devOtp} ]`);

  // 6. Test Exclusive Super Admin Middleware Lock
  let nextCalled1 = false;
  let mwStatus1 = 200;
  let mwData1 = null;
  const mockMwRes1 = {
    status(s) {
      mwStatus1 = s;
      return this;
    },
    json(d) {
      mwData1 = d;
      return this;
    },
  };

  // Attempt 1: Regular Store Owner
  superAdminOnly(
    { user: { email: 'store@naveedpos.com', role: 'STORE_OWNER' } },
    mockMwRes1,
    () => {
      nextCalled1 = true;
    }
  );
  assert(mwStatus1 === 403 && !nextCalled1, 'Store Owner blocked from Super Admin route with HTTP 403');

  // Attempt 2: Unauthorized email claiming SUPER_ADMIN role
  let nextCalled2 = false;
  let mwStatus2 = 200;
  let mwData2 = null;
  const mockMwRes2 = {
    status(s) {
      mwStatus2 = s;
      return this;
    },
    json(d) {
      mwData2 = d;
      return this;
    },
  };

  superAdminOnly(
    { user: { email: 'hacker@example.com', role: 'SUPER_ADMIN' } },
    mockMwRes2,
    () => {
      nextCalled2 = true;
    }
  );
  assert(mwStatus2 === 403 && !nextCalled2, 'Non-master email claiming SUPER_ADMIN role blocked with HTTP 403');

  // Attempt 3: Exclusive Master Super Admin web.naveedkhan@gmail.com
  let nextCalled3 = false;
  superAdminOnly(
    { user: { email: 'web.naveedkhan@gmail.com', role: 'SUPER_ADMIN' } },
    mockMwRes2,
    () => {
      nextCalled3 = true;
    }
  );
  assert(nextCalled3 === true, 'Exclusive master web.naveedkhan@gmail.com granted access by superAdminOnly');

  // Attempt 4: Safe legacy alias naveed@naveedpos.com
  let nextCalled4 = false;
  superAdminOnly(
    { user: { email: 'naveed@naveedpos.com', role: 'SUPER_ADMIN' } },
    mockMwRes2,
    () => {
      nextCalled4 = true;
    }
  );
  assert(nextCalled4 === true, 'Legacy alias naveed@naveedpos.com allowed access by superAdminOnly');

  // 7. Test Assisted Client Store Provisioning from Super Admin
  let createStatus = 200;
  let createData = null;
  const mockCreateRes = {
    status(s) {
      createStatus = s;
      return this;
    },
    json(d) {
      createData = d;
      return this;
    },
  };

  const clientEmail = `apex_${Date.now()}@footwearmart.pk`;
  const clientPassword = 'ApexFootwear2026!';

  await createTenant(
    {
      user: superAdmin,
      body: {
        name: 'Apex Footwear Mart',
        ownerName: 'Tariq Mehmood Khan',
        ownerEmail: clientEmail,
        ownerPassword: clientPassword,
        phone: '0300-8888777',
        businessType: 'FOOTWEAR',
        plan: 'trial',
      },
    },
    mockCreateRes,
    mockNext
  );

  assert(createStatus === 201, 'Super Admin assisted store creation returned HTTP 201');
  assert(createData?.success === true, 'Store provisioning succeeded');
  assert(createData?.tenant?.businessType === 'FOOTWEAR', 'Created tenant businessType is strictly FOOTWEAR');
  assert(createData?.tenant?.status === 'trial', 'Created tenant status is trial');
  assert(!!createData?.tenant?.subscriptionExpiresAt, 'Created tenant has 14-day trial expiry timestamp');
  assert(createData?.credentials?.email === clientEmail.toLowerCase(), 'Created credentials confirmation contains exact email');
  assert(createData?.credentials?.password === clientPassword, 'Created credentials confirmation contains plaintext password for immediate handoff');
  assert(createData?.credentials?.phone === '0300-8888777', 'Created credentials confirmation contains phone number');

  // 8. Test Client Login with Provisioned Credentials
  let clientLoginStatus = 200;
  let clientLoginData = null;
  const mockClientLoginRes = {
    status(s) {
      clientLoginStatus = s;
      return this;
    },
    json(d) {
      clientLoginData = d;
      return this;
    },
    cookie() {
      return this;
    },
  };

  await login(
    {
      body: {
        email: `  ${clientEmail.toUpperCase()}  `, // Test whitespace and uppercase normalization
        password: clientPassword,
      },
    },
    mockClientLoginRes,
    mockNext
  );

  assert(clientLoginStatus === 200, 'Provisioned client store login returned HTTP 200');
  assert(clientLoginData?.success === true, 'Provisioned client store login succeeded with normalized email');
  assert(!clientLoginData?.requireOtp, 'Regular merchant store login does not require Super Admin OTP');
  assert(
    clientLoginData?.user?.role === 'STORE_OWNER',
    `Client user role is strictly STORE_OWNER (actual: ${clientLoginData?.user?.role})`
  );
  assert(clientLoginData?.user?.role !== 'SUPER_ADMIN', 'Client user role is strictly NOT SUPER_ADMIN');
  assert(!!clientLoginData?.user?.tenantId, 'Client user has valid non-null tenantId');
  assert(clientLoginData?.user?.storeName === 'Apex Footwear Mart', 'Client user storeName matches created store');
  assert(clientLoginData?.user?.businessType === 'FOOTWEAR', 'Client user businessType is FOOTWEAR');
  assert(!!clientLoginData?.token, 'Client user received authenticated store JWT token');

  // 8b. Test Client Login using Phone Number (e.g. 03008888777 and 0300-8888777)
  let phoneLoginStatus = 200;
  let phoneLoginData = null;
  const mockPhoneLoginRes = {
    status(s) {
      phoneLoginStatus = s;
      return this;
    },
    json(d) {
      phoneLoginData = d;
      return this;
    },
    cookie() {
      return this;
    },
  };

  await login(
    {
      body: {
        identifier: '03008888777',
        password: clientPassword,
      },
    },
    mockPhoneLoginRes,
    mockNext
  );

  assert(phoneLoginStatus === 200, 'Client login via mobile number 03008888777 returned HTTP 200');
  assert(phoneLoginData?.success === true, 'Client login via mobile digits succeeded');
  assert(phoneLoginData?.user?.email === clientEmail.toLowerCase(), 'Phone lookup resolved to correct client user');

  // 8c. Test Super Admin Re-provisioning / Updating Existing User Password
  const updatedClientPassword = 'NewSecretPassword2026!';
  let updateStatus = 200;
  let updateData = null;
  const mockUpdateRes = {
    status(s) {
      updateStatus = s;
      return this;
    },
    json(d) {
      updateData = d;
      return this;
    },
  };

  await createTenant(
    {
      user: superAdmin,
      body: {
        name: 'Apex Footwear Mart Updated',
        ownerName: 'Tariq Mehmood Khan',
        ownerEmail: clientEmail, // Existing email
        ownerPassword: updatedClientPassword,
        phone: '0300-8888777',
        businessType: 'FOOTWEAR',
        plan: 'standard',
        subscriptionMonths: 12,
      },
    },
    mockUpdateRes,
    mockNext
  );

  assert(updateStatus === 201, 'Re-provisioning existing store/user returned HTTP 201');
  assert(updateData?.credentials?.password === updatedClientPassword, 'Updated credentials confirmation returned new password');

  // Login with new password
  let newPassLoginStatus = 200;
  let newPassLoginData = null;
  const mockNewPassRes = {
    status(s) {
      newPassLoginStatus = s;
      return this;
    },
    json(d) {
      newPassLoginData = d;
      return this;
    },
    cookie() {
      return this;
    },
  };

  await login(
    {
      body: {
        email: clientEmail,
        password: updatedClientPassword,
      },
    },
    mockNewPassRes,
    mockNext
  );

  assert(newPassLoginStatus === 200, 'Login with newly updated password returned HTTP 200');
  assert(newPassLoginData?.success === true, 'Login with updated password succeeded');

  // 9. Verify client user is strictly blocked from Super Admin endpoint
  let clientForbiddenStatus = 200;
  let clientForbiddenData = null;
  const mockForbiddenRes = {
    status(s) {
      clientForbiddenStatus = s;
      return this;
    },
    json(d) {
      clientForbiddenData = d;
      return this;
    },
  };
  let nextCalledForbidden = false;
  superAdminOnly(
    { user: clientLoginData.user },
    mockForbiddenRes,
    () => { nextCalledForbidden = true; }
  );
  assert(clientForbiddenStatus === 403, 'Client store owner is rejected with HTTP 403 by superAdminOnly');
  assert(!nextCalledForbidden, 'Next was NOT called for unauthorized client user in superAdminOnly');

  // 10. Verify starter products were pre-seeded for this tenant in memoryStore
  const tenantProducts = memoryStore.products.filter(
    (p) => String(p.tenantId) === String(clientLoginData.user.tenantId)
  );
  assert(tenantProducts.length > 0, `Starter products pre-seeded for FOOTWEAR store (${tenantProducts.length} items found)`);
  assert(
    tenantProducts.every((p) => (p.businessType || 'FOOTWEAR').toUpperCase() === 'FOOTWEAR'),
    'All starter products for the new store match the FOOTWEAR businessType'
  );

  console.log(`\n======================================================================`);
  console.log(`🎉 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log(`======================================================================\n`);

  if (failed > 0) process.exit(1);
}

runSuperAdminOtpTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
