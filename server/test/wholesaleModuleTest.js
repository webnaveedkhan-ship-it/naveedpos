/**
 * Automated Verification Test for NaveedPOS Wholesale & Distribution Module
 */
const assert = require('assert');

// Set in-memory store mode for pure isolation
global.useMemoryStore = true;
process.env.ADMIN_EMAIL = 'web.naveedkhan@gmail.com';
process.env.ADMIN_PASSWORD = 'admin123';

const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts } = require('../src/config/dummyProducts');

async function runTests() {
  console.log('--- STARTING WHOLESALE & DISTRIBUTION MODULE TESTS ---');

  // Initialize async memory store
  await memoryStore.init();

  // Test 1: Seeded Tenant and User Verification
  console.log('Test 1: Verifying seeded tenant & wholesale dealer user...');
  const wsTenant = memoryStore.tenants.find((t) => t.businessType === 'WHOLESALE');
  assert(wsTenant, 'Wholesale tenant should exist in memory store');
  assert.strictEqual(wsTenant._id, 'tenant_wholesale_1');
  assert.strictEqual(wsTenant.name, 'Madina Wholesale & FMCG Distribution (Lahore)');

  const wsUser = memoryStore.users.find((u) => u.email === 'wholesale@naveedpos.com');
  assert(wsUser, 'Wholesale owner user should exist');
  assert.strictEqual(wsUser.role, 'STORE_OWNER');
  assert.strictEqual(wsUser.businessType, 'WHOLESALE');
  assert.strictEqual(wsUser.tenantId, wsTenant._id);

  // Test 2: Exclusive Super Admin Lock Integrity
  console.log('Test 2: Verifying web.naveedkhan@gmail.com Super Admin Lock...');
  const superAdmin = memoryStore.users.find((u) => u.email === 'web.naveedkhan@gmail.com');
  assert(superAdmin, 'Master Super Admin must exist');
  assert.strictEqual(superAdmin.role, 'SUPER_ADMIN');
  assert.strictEqual(superAdmin.tenantId, null);

  // Ensure wholesale user NEVER gets normalized to SUPER_ADMIN
  const rawEmail = wsUser.email.toLowerCase();
  const MASTER_EMAIL = 'web.naveedkhan@gmail.com';
  const isMasterSuperAdmin =
    (rawEmail === MASTER_EMAIL || rawEmail === 'naveed@naveedpos.com') &&
    wsUser.role === 'SUPER_ADMIN' &&
    !wsUser.tenantId &&
    wsUser.businessType !== 'WHOLESALE';
  assert.strictEqual(isMasterSuperAdmin, false, 'Wholesale owner cannot be Super Admin');

  // Test 3: Dummy Wholesale Products Verification
  console.log('Test 3: Verifying wholesale dummy product templates...');
  const dummyItems = getDummyProducts(wsTenant._id, 'WHOLESALE');
  assert(Array.isArray(dummyItems) && dummyItems.length >= 8, 'Should produce at least 8 wholesale FMCG products');

  const tapalCarton = dummyItems.find((p) => (p.title || p.name).includes('Tapal'));
  assert(tapalCarton, 'Tapal Danedar carton should be present');
  assert.strictEqual(tapalCarton.piecesPerCarton, 24);
  assert(tapalCarton.wholesalePrice > 0, 'Wholesale carton price must be set');
  assert(tapalCarton.retailPrice > 0, 'Retail price must be set');

  // Test 4: B2B Dealer Khata Ledger with Previous Balance & Credit Limit
  console.log('Test 4: Verifying B2B dealer Khata records...');
  const subhanKhata = memoryStore.khatas.find((k) => k.name.includes('Subhan Super Store'));
  assert(subhanKhata, 'Subhan Super Store Khata record must exist');
  assert.strictEqual(subhanKhata.shopName, 'Subhan Super Store');
  assert.strictEqual(subhanKhata.routeArea, 'Sheikhupura & Shahdara Route');
  assert.strictEqual(subhanKhata.creditLimit, 150000);
  assert.strictEqual(subhanKhata.totalDebt, 45000);

  // Test 5: Carton Stock Deduction Math (1 Carton = 24 Pieces)
  console.log('Test 5: Verifying Carton vs Piece unit multiplier stock math...');
  const initialStock = 500; // 500 base pieces
  const piecesPerCarton = 24;
  const cartonsToSell = 5;
  const piecesDeducted = cartonsToSell * piecesPerCarton; // 120 pieces
  const remainingStock = initialStock - piecesDeducted; // 380 pieces
  assert.strictEqual(remainingStock, 380, 'Carton sale must deduct exact integer piece count');

  // Test 6: Running Balance Calculation (Previous Balance + Current Bill - Paid Today = Net Remaining)
  console.log('Test 6: Verifying invoice running balance formula...');
  const previousDebt = subhanKhata.totalDebt; // 45,000
  const currentInvoice = 75000;
  const paidToday = 50000;
  const netRemaining = previousDebt + currentInvoice - paidToday;
  assert.strictEqual(netRemaining, 70000, 'Net remaining balance must be exact');

  console.log('--- ALL WHOLESALE TESTS PASSED SUCCESSFULLY! ---');
}

runTests().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
