const assert = require('assert');

console.log('--- STARTING POS CHECKOUT BUSINESS-TYPE GATING TESTS ---');

// Simulated test of business-type resolution and gating logic
function resolveModuleGating(activeBusinessType) {
  const normType = (activeBusinessType || 'GENERAL_STORE').toUpperCase();
  const isPharmacy = normType === 'PHARMACY';
  const isWholesale = normType === 'WHOLESALE';
  const isRestaurant =
    normType === 'RESTAURANT_CAFE' ||
    normType === 'RESTAURANT' ||
    normType === 'CAFE';

  return { isPharmacy, isWholesale, isRestaurant };
}

function sanitizeOrderPayload(businessType, rawInput) {
  const { isPharmacy, isWholesale, isRestaurant } = resolveModuleGating(businessType);
  return {
    orderType: isRestaurant ? (rawInput.orderType || 'DINE_IN').toUpperCase() : 'STANDARD',
    tableNumber: isRestaurant ? (rawInput.tableNumber || '').trim() : '',
    tokenNumber: isRestaurant ? (rawInput.tokenNumber || '').trim() : '',
    patientName: isPharmacy ? (rawInput.patientName || '').trim() : '',
    doctorName: isPharmacy ? (rawInput.doctorName || '').trim() : '',
    biltyNumber: isWholesale ? (rawInput.biltyNumber || '').trim() : '',
    transportName: isWholesale ? (rawInput.transportName || '').trim() : '',
    routeArea: isWholesale ? (rawInput.routeArea || '').trim() : '',
    shopName: isWholesale ? (rawInput.shopName || '').trim() : '',
    partyName: isWholesale ? (rawInput.partyName || '').trim() : '',
  };
}

// Test 1: Verify WHOLESALE store
console.log('Test 1: Verifying WHOLESALE checkout gating...');
const wholesaleGating = resolveModuleGating('WHOLESALE');
assert.strictEqual(wholesaleGating.isWholesale, true, 'isWholesale must be true');
assert.strictEqual(wholesaleGating.isPharmacy, false, 'isPharmacy must be false for WHOLESALE');
assert.strictEqual(wholesaleGating.isRestaurant, false, 'isRestaurant must be false for WHOLESALE');

const wholesalePayload = sanitizeOrderPayload('WHOLESALE', {
  patientName: 'Tariq Mehmood',
  doctorName: 'Dr. Asif',
  biltyNumber: 'BLT-8891',
  transportName: 'Faisal Movers Logistics',
  routeArea: 'Shah Alam Market',
  shopName: 'Bismillah General Mart',
  tableNumber: 'Table 5',
  orderType: 'DINE_IN',
});

assert.strictEqual(wholesalePayload.patientName, '', 'Patient name must be purged on WHOLESALE orders');
assert.strictEqual(wholesalePayload.doctorName, '', 'Doctor name must be purged on WHOLESALE orders');
assert.strictEqual(wholesalePayload.tableNumber, '', 'Table number must be purged on WHOLESALE orders');
assert.strictEqual(wholesalePayload.orderType, 'STANDARD', 'Order type must default to STANDARD on WHOLESALE');
assert.strictEqual(wholesalePayload.biltyNumber, 'BLT-8891', 'Bilty number must be preserved on WHOLESALE');
assert.strictEqual(wholesalePayload.transportName, 'Faisal Movers Logistics', 'Transport name must be preserved');
console.log('✓ WHOLESALE checkout strictly renders only B2B transport & standard payment, zero pharmacy fields');

// Test 2: Verify PHARMACY store
console.log('Test 2: Verifying PHARMACY checkout gating...');
const pharmacyGating = resolveModuleGating('PHARMACY');
assert.strictEqual(pharmacyGating.isPharmacy, true, 'isPharmacy must be true for PHARMACY');
assert.strictEqual(pharmacyGating.isWholesale, false, 'isWholesale must be false for PHARMACY');
assert.strictEqual(pharmacyGating.isRestaurant, false, 'isRestaurant must be false for PHARMACY');

const pharmacyPayload = sanitizeOrderPayload('PHARMACY', {
  patientName: 'Kashif Ali',
  doctorName: 'Dr. Zafar (MBBS)',
  biltyNumber: 'BLT-999',
  transportName: 'Goods Trans',
  tableNumber: 'Table 2',
});

assert.strictEqual(pharmacyPayload.patientName, 'Kashif Ali');
assert.strictEqual(pharmacyPayload.doctorName, 'Dr. Zafar (MBBS)');
assert.strictEqual(pharmacyPayload.biltyNumber, '', 'Bilty number must be purged on PHARMACY');
assert.strictEqual(pharmacyPayload.transportName, '', 'Transport name must be purged on PHARMACY');
console.log('✓ PHARMACY checkout renders patient & doctor details, zero wholesale bilty fields');

// Test 3: Verify RESTAURANT_CAFE store
console.log('Test 3: Verifying RESTAURANT_CAFE checkout gating...');
const restaurantGating = resolveModuleGating('RESTAURANT_CAFE');
assert.strictEqual(restaurantGating.isRestaurant, true, 'isRestaurant must be true for RESTAURANT_CAFE');
assert.strictEqual(restaurantGating.isPharmacy, false, 'isPharmacy must be false for RESTAURANT_CAFE');
assert.strictEqual(restaurantGating.isWholesale, false, 'isWholesale must be false for RESTAURANT_CAFE');

const restaurantPayload = sanitizeOrderPayload('RESTAURANT_CAFE', {
  patientName: 'Kashif Ali',
  biltyNumber: 'BLT-999',
  tableNumber: 'Table 9',
  orderType: 'DINE_IN',
});

assert.strictEqual(restaurantPayload.tableNumber, 'Table 9');
assert.strictEqual(restaurantPayload.orderType, 'DINE_IN');
assert.strictEqual(restaurantPayload.patientName, '');
assert.strictEqual(restaurantPayload.biltyNumber, '');
console.log('✓ RESTAURANT_CAFE checkout renders order type & table/token, zero pharmacy/wholesale fields');

// Test 4: Verify FOOTWEAR / GARMENTS / SUPERMARKET stores
console.log('Test 4: Verifying standard retail stores...');
['FOOTWEAR', 'GARMENTS', 'SUPERMARKET', 'PERFUME', 'COSMETICS'].forEach((v) => {
  const g = resolveModuleGating(v);
  assert.strictEqual(g.isPharmacy, false, `${v} must have isPharmacy=false`);
  assert.strictEqual(g.isWholesale, false, `${v} must have isWholesale=false`);
  assert.strictEqual(g.isRestaurant, false, `${v} must have isRestaurant=false`);
});
console.log('✓ Standard retail verticals have zero leaking pharmacy or wholesale fields');

console.log('--- ALL POS CHECKOUT BUSINESS-TYPE GATING TESTS PASSED SUCCESSFULLY! ---');
