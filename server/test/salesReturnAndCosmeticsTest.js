/**
 * salesReturnAndCosmeticsTest.js
 * Comprehensive automated test suite verifying:
 * 1. Cosmetics (COSMETICS) Business Module Support & Product Templates
 * 2. Universal Sales Return with Stock Auto-Restoration (Cash & Card)
 * 3. Khata Udhar Debt Reduction and RETURN_CREDIT ledger logging
 * 4. Net Revenue and Today's Sales Live Recalculation
 */

global.useMemoryStore = true;
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts, COSMETICS_PRODUCTS_TEMPLATE } = require('../src/config/dummyProducts');
const orderController = require('../src/controllers/orderController');
const reportController = require('../src/controllers/reportController');
const superAdminController = require('../src/controllers/superAdminController');

async function runTests() {
  console.log('🧪 Starting Universal Sales Return & Cosmetics Business Module Test Suite...\n');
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

  // =========================================================================
  // TEST SUITE 1: Cosmetics Business Module & Dummy Products
  // =========================================================================
  console.log('--- TEST SUITE 1: Cosmetics Module & Product Catalog ---');
  try {
    assert(Array.isArray(COSMETICS_PRODUCTS_TEMPLATE) && COSMETICS_PRODUCTS_TEMPLATE.length >= 6, 'Cosmetics dummy products template defined with at least 6 products');

    const dummyCosmetics = getDummyProducts('COSMETICS');
    assert(dummyCosmetics.length >= 6, 'getDummyProducts("COSMETICS") returns cosmetics catalog');

    const foundation = dummyCosmetics.find((p) => p.title.toLowerCase().includes('foundation'));
    assert(!!foundation, 'Found Fit Me Liquid Foundation in cosmetics catalog');
    assert(foundation.businessType === 'COSMETICS', 'Foundation has businessType "COSMETICS"');
    assert(Array.isArray(foundation.variants) && foundation.variants.length >= 3, 'Foundation has multiple shade variants (115, 120, 128)');
    assert(foundation.variants.some((v) => v.shade === '128 Warm Nude'), 'Foundation has specific shade "128 Warm Nude"');

    const lipstick = dummyCosmetics.find((p) => p.title.toLowerCase().includes('lipstick'));
    assert(!!lipstick, 'Found Matte Lipstick in cosmetics catalog');
    assert(lipstick.variants.some((v) => v.shade.includes('205') || v.color.includes('205')), 'Lipstick has shade "205" (Matte Red 205)');

    // Test creating a tenant with businessType COSMETICS in Super Admin
    let createStoreRes = null;
    const reqCreate = {
      body: {
        name: 'Glamour Beauty Bar',
        businessType: 'COSMETICS',
        plan: 'cosmetics_starter',
        ownerName: 'Ayesha Khan',
        phone: '0300-9876543',
        email: 'ayesha.beauty@naveedpos.com',
        password: 'Password123!',
      },
      user: { _id: 'super_admin_user', role: 'SUPER_ADMIN', email: 'web.naveedkhan@gmail.com' },
    };
    const resCreate = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        createStoreRes = data;
        return this;
      },
    };

    await superAdminController.createTenant(reqCreate, resCreate, () => {});
    assert(createStoreRes && createStoreRes.success === true, 'Successfully created COSMETICS store via Super Admin');
    assert(createStoreRes.tenant && createStoreRes.tenant.businessType === 'COSMETICS', 'Created store has exact businessType "COSMETICS"');
    assert(createStoreRes.user && createStoreRes.user.businessType === 'COSMETICS', 'Store Owner user linked with businessType "COSMETICS"');
  } catch (err) {
    console.error('Error in TEST SUITE 1:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 2: Universal Sales Return on CASH Sale (Stock Restore + Refund)
  // =========================================================================
  console.log('\n--- TEST SUITE 2: CASH Sale Return & Stock Auto-Restoration ---');
  try {
    const tenantId = 'tenant_cosmetics_test';
    const initialStock = 20;
    const initialVariantStock = 10;

    // Seed test product in memory store
    const testProduct = {
      _id: 'prod_foundation_001',
      tenantId,
      title: 'Luminous Silk Foundation',
      brand: 'Armani Beauty',
      businessType: 'COSMETICS',
      price: 2500,
      costPrice: 1500,
      stock: initialStock,
      stockQuantity: initialStock,
      variants: [
        {
          sku: 'FND-128',
          shade: '128 Warm Nude',
          size: '30ml',
          price: 2500,
          costPrice: 1500,
          stock: initialVariantStock,
          stockQuantity: initialVariantStock,
        },
      ],
    };
    memoryStore.products.push(testProduct);

    // Create a completed CASH order: 2 bottles of Foundation
    const orderQty = 2;
    testProduct.stock -= orderQty;
    testProduct.stockQuantity = testProduct.stock;
    testProduct.variants[0].stock -= orderQty;
    testProduct.variants[0].stockQuantity = testProduct.variants[0].stock;

    const cashOrder = {
      _id: 'ord_cash_001',
      tenantId,
      orderNumber: 'NPOS-9001',
      customer: { name: 'Walk-in Customer', phone: '0300-1111111' },
      items: [
        {
          _id: 'item_001',
          product: testProduct._id,
          title: testProduct.title,
          sku: 'FND-128',
          shade: '128 Warm Nude',
          price: 2500,
          costPrice: 1500,
          quantity: orderQty,
          subtotal: 5000,
          returnedQuantity: 0,
        },
      ],
      subtotal: 5000,
      grandTotal: 5000,
      totalCost: 3000,
      netProfit: 2000,
      paymentMethod: 'CASH',
      status: 'completed',
      totalRefunded: 0,
      totalCostRefunded: 0,
      returns: [],
      createdAt: new Date(),
    };
    memoryStore.orders.push(cashOrder);

    assert(testProduct.stock === initialStock - orderQty, `Product stock decremented to ${testProduct.stock} after sale`);
    assert(testProduct.variants[0].stock === initialVariantStock - orderQty, `Variant stock decremented to ${testProduct.variants[0].stock} after sale`);

    // Process partial return: return 1 bottle
    let returnResponse = null;
    const reqReturn = {
      params: { id: cashOrder._id },
      body: {
        orderId: cashOrder._id,
        items: [
          {
            orderItemId: 'item_001',
            sku: 'FND-128',
            quantity: 1,
            reason: 'Customer wanted different shade',
          },
        ],
        refundMethod: 'CASH',
        reason: 'Customer wanted different shade',
      },
      user: { _id: 'cashier_user', name: 'Cashier Naveed', tenantId },
    };

    const resReturn = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        returnResponse = data;
        return this;
      },
    };

    await orderController.processSalesReturn(reqReturn, resReturn, () => {});

    assert(returnResponse && returnResponse.success === true, 'POST /api/orders/:id/return returned success: true');
    assert(returnResponse.salesReturn && returnResponse.salesReturn.returnNumber.startsWith('RET-'), 'Generated valid returnNumber starting with RET-');
    assert(returnResponse.salesReturn.totalRefundAmount === 2500, 'Refund amount correctly computed as Rs. 2,500');
    assert(returnResponse.salesReturn.totalCostRefunded === 1500, 'Cost refunded correctly computed as Rs. 1,500');

    // Verify stock auto-restored
    assert(testProduct.stock === initialStock - 1, `Parent product stock incremented back to ${testProduct.stock}`);
    assert(testProduct.variants[0].stock === initialVariantStock - 1, `Variant stock incremented back to ${testProduct.variants[0].stock}`);

    // Verify order status and audit trail
    assert(cashOrder.status === 'partially_refunded', 'Order status updated to "partially_refunded"');
    assert(cashOrder.totalRefunded === 2500, 'Order totalRefunded tracked as Rs. 2,500');
    assert(cashOrder.items[0].returnedQuantity === 1, 'Item returnedQuantity tracked as 1');

    // Process remaining 1 bottle return
    let returnResponse2 = null;
    const reqReturn2 = {
      params: { id: cashOrder._id },
      body: {
        orderId: cashOrder._id,
        items: [
          {
            orderItemId: 'item_001',
            sku: 'FND-128',
            quantity: 1,
            reason: 'Defective pump',
          },
        ],
      },
      user: { _id: 'cashier_user', name: 'Cashier Naveed', tenantId },
    };
    const resReturn2 = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        returnResponse2 = data;
        return this;
      },
    };

    await orderController.processSalesReturn(reqReturn2, resReturn2, () => {});
    assert(returnResponse2 && returnResponse2.success === true, 'Successfully returned remaining item');
    assert(cashOrder.status === 'refunded', 'Order status fully updated to "refunded" once all items returned');
    assert(cashOrder.totalRefunded === 5000, 'Order totalRefunded equals full grandTotal (5,000 PKR)');
    assert(testProduct.stock === initialStock, `Parent stock fully restored to original ${initialStock}`);
    assert(testProduct.variants[0].stock === initialVariantStock, `Variant stock fully restored to original ${initialVariantStock}`);
  } catch (err) {
    console.error('Error in TEST SUITE 2:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 2B: Specific ord_1795596280486 string ID return
  // =========================================================================
  console.log('\n--- TEST SUITE 2B: ord_1795596280486 String ID Protection ---');
  try {
    const tenantId = 'tenant_ord_test';
    const specificOrderId = 'ord_1795596280486';

    const sampleProduct = {
      _id: 'prod_lip_001',
      tenantId,
      title: 'Medora Matte Red 205',
      sku: 'MED-LIP-205',
      price: 420,
      costPrice: 280,
      stock: 50,
      stockQuantity: 50,
      variants: [],
    };
    memoryStore.products.push(sampleProduct);

    const specificOrder = {
      _id: specificOrderId,
      tenantId,
      orderNumber: 'NPOS-261125-7788',
      items: [
        {
          _id: 'item_lip_001',
          product: sampleProduct._id,
          title: sampleProduct.title,
          sku: sampleProduct.sku,
          price: 420,
          costPrice: 280,
          quantity: 2,
          subtotal: 840,
          returnedQuantity: 0,
        },
      ],
      subtotal: 840,
      grandTotal: 840,
      totalCost: 560,
      paymentMethod: 'CASH',
      status: 'completed',
      totalRefunded: 0,
      totalCostRefunded: 0,
      createdAt: new Date(),
    };
    memoryStore.orders.push(specificOrder);

    // Call processSalesReturn with the exact identifier that previously failed
    let specificReturnRes = null;
    let nextError = null;
    const reqSpecific = {
      params: { id: specificOrderId },
      body: {
        orderId: specificOrderId,
        orderNumber: 'NPOS-261125-7788',
        items: [
          {
            orderItemId: 'item_lip_001',
            sku: 'MED-LIP-205',
            quantity: 1,
            reason: 'Wrong color selected',
          },
        ],
      },
      user: { _id: 'cashier_user', name: 'Naveed Cashier', tenantId },
    };

    const resSpecific = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        specificReturnRes = data;
        return this;
      },
    };

    await orderController.processSalesReturn(reqSpecific, resSpecific, (err) => {
      nextError = err;
    });

    assert(nextError === null, `No CastError or unhandled exception thrown for id "${specificOrderId}"`);
    assert(specificReturnRes && specificReturnRes.success === true, `Successfully processed return for "${specificOrderId}" without 404`);
    assert(specificReturnRes.salesReturn && specificReturnRes.salesReturn.totalRefundAmount === 420, 'Refunded amount matches 420 PKR');
    assert(specificOrder.totalRefunded === 420, 'Order totalRefunded is 420 PKR');
    assert(specificOrder.status === 'partially_refunded', 'Order status is partially_refunded');

    // Also test getOrderById with the exact identifier
    let getOrderRes = null;
    const reqGetOrder = {
      params: { id: specificOrderId },
      user: { tenantId },
    };
    const resGetOrder = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        getOrderRes = data;
        return this;
      },
    };
    await orderController.getOrderById(reqGetOrder, resGetOrder, (err) => {
      nextError = err;
    });

    assert(getOrderRes && getOrderRes.success === true, `getOrderById resolves "${specificOrderId}" without CastError`);
    assert(getOrderRes.order && getOrderRes.order.orderNumber === 'NPOS-261125-7788', 'getOrderById returns accurate orderNumber');
  } catch (err) {
    console.error('Error in TEST SUITE 2B:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 3: Universal Sales Return on KHATA Sale (Debt Auto-Reduction)
  // =========================================================================
  console.log('\n--- TEST SUITE 3: KHATA Udhar Return & Customer Balance Credit ---');
  try {
    const tenantId = 'tenant_khata_test';

    // Seed customer in memory store
    const testCustomerKhata = {
      _id: 'khata_cust_001',
      tenantId,
      name: 'Boutique Client Sana',
      phone: '0321-4455667',
      totalDebt: 8000, // starting debt
      transactions: [],
    };
    memoryStore.khatas.push(testCustomerKhata);

    // Seed product
    const serumProduct = {
      _id: 'prod_serum_001',
      tenantId,
      title: 'Hyaluronic Acid 2% + B5 Serum',
      businessType: 'COSMETICS',
      price: 3000,
      costPrice: 1800,
      stock: 15,
      stockQuantity: 15,
      variants: [],
    };
    memoryStore.products.push(serumProduct);

    // Create a KHATA sale for 1 serum (3,000 PKR) -> debt becomes 8000 + 3000 = 11,000 PKR
    serumProduct.stock -= 1;
    serumProduct.stockQuantity = serumProduct.stock;
    testCustomerKhata.totalDebt += 3000;

    const khataOrder = {
      _id: 'ord_khata_001',
      tenantId,
      orderNumber: 'NPOS-9002',
      customer: {
        name: testCustomerKhata.name,
        phone: testCustomerKhata.phone,
        khataId: testCustomerKhata._id,
      },
      items: [
        {
          _id: 'item_serum_001',
          product: serumProduct._id,
          title: serumProduct.title,
          price: 3000,
          costPrice: 1800,
          quantity: 1,
          subtotal: 3000,
          returnedQuantity: 0,
        },
      ],
      subtotal: 3000,
      grandTotal: 3000,
      totalCost: 1800,
      netProfit: 1200,
      paymentMethod: 'KHATA',
      status: 'completed',
      totalRefunded: 0,
      totalCostRefunded: 0,
      returns: [],
      createdAt: new Date(),
    };
    memoryStore.orders.push(khataOrder);

    assert(testCustomerKhata.totalDebt === 11000, 'Customer debt before return is 11,000 PKR');

    // Return the serum
    let khataReturnRes = null;
    const reqKhataReturn = {
      params: { id: khataOrder._id },
      body: {
        orderId: khataOrder._id,
        items: [
          {
            orderItemId: 'item_serum_001',
            quantity: 1,
            reason: 'Allergic reaction / returned bottle',
          },
        ],
      },
      user: { _id: 'cashier_user', name: 'Cashier Naveed', tenantId },
    };
    const resKhataReturn = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        khataReturnRes = data;
        return this;
      },
    };

    await orderController.processSalesReturn(reqKhataReturn, resKhataReturn, () => {});

    assert(khataReturnRes && khataReturnRes.success === true, 'KHATA return processed successfully');
    assert(khataReturnRes.salesReturn.refundMethod === 'KHATA_CREDIT', 'Refund method marked as KHATA_CREDIT');
    assert(testCustomerKhata.totalDebt === 8000, `Customer Khata totalDebt reduced back to 8,000 PKR (was 11,000 PKR)`);
    assert(testCustomerKhata.transactions.length > 0, 'New transaction logged in Khata ledger');

    const lastTx = testCustomerKhata.transactions[0];
    assert(lastTx.type === 'RETURN_CREDIT', 'Ledger transaction type is "RETURN_CREDIT"');
    assert(lastTx.amount === 3000, 'Ledger transaction amount is 3,000 PKR');
    assert(lastTx.balanceAfter === 8000, 'Ledger balanceAfter reflects 8,000 PKR');
    assert(serumProduct.stock === 15, `Serum product stock auto-restored back to 15`);
  } catch (err) {
    console.error('Error in TEST SUITE 3:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 4: Reports & Net Sales Calculation Deducts Returns
  // =========================================================================
  console.log('\n--- TEST SUITE 4: Reports & Net Revenue Recalculation ---');
  try {
    const reportTenantId = 'tenant_report_test';

    // 1 completed order (Rs. 10,000)
    const cleanOrder = {
      _id: 'ord_rep_001',
      tenantId: reportTenantId,
      orderNumber: 'NPOS-REP-1',
      grandTotal: 10000,
      totalCost: 6000,
      netProfit: 4000,
      paymentMethod: 'CASH',
      status: 'completed',
      totalRefunded: 0,
      totalCostRefunded: 0,
      createdAt: new Date(),
    };

    // 1 partially refunded order (Original Rs. 5,000, refunded Rs. 2,000 -> Net Rs. 3,000)
    const partialOrder = {
      _id: 'ord_rep_002',
      tenantId: reportTenantId,
      orderNumber: 'NPOS-REP-2',
      grandTotal: 5000,
      totalCost: 3000,
      netProfit: 2000,
      paymentMethod: 'CASH',
      status: 'partially_refunded',
      totalRefunded: 2000,
      totalCostRefunded: 1200,
      createdAt: new Date(),
    };

    memoryStore.orders.push(cleanOrder, partialOrder);

    let salesReportData = null;
    const reqReport = {
      query: { period: 'today' },
      user: { tenantId: reportTenantId, role: 'STORE_OWNER' },
    };
    const resReport = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        salesReportData = data;
        return this;
      },
    };

    await reportController.getSalesReport(reqReport, resReport, () => {});

    assert(salesReportData && salesReportData.success === true, 'getSalesReport returned success');
    // Expected net sales: 10,000 + (5,000 - 2,000) = 13,000 PKR
    assert(salesReportData.summary.totalSales === 13000, `Report totalSales accurately deducts refund: Rs. ${salesReportData.summary.totalSales} (Expected: 13,000)`);

    // Expected net profit: 4,000 + (3,000 - (3000 - 1200)) = 4,000 + (3,000 - 1800) = 4,000 + 1,200 = 5,200 PKR
    assert(salesReportData.summary.netProfit === 5200, `Report netProfit accurately recalculates: Rs. ${salesReportData.summary.netProfit} (Expected: 5,200)`);
  } catch (err) {
    console.error('Error in TEST SUITE 4:', err);
    failed++;
  }

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log(`\n========================================`);
  console.log(`TEST SUMMARY: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
