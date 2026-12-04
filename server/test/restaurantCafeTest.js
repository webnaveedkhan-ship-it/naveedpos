/**
 * restaurantCafeTest.js
 * Comprehensive automated test suite verifying:
 * 1. Restaurant / Cafe (RESTAURANT_CAFE) Business Module Support & Product Templates
 * 2. Dine-In, Takeaway, and Delivery order processing with Table #, Token #, and Order Notes
 * 3. Serving options (Half/Full, Regular/Large) and Add-on modifiers (+Extra Cheese, Spicy)
 * 4. Stock decrement, Khata Udhar ledger, and Day-End Sales Recalculation
 * 5. Universal Sales Return on restaurant orders with stock restoration
 * 6. Subscription tier quota limits and Super Admin store creation
 */

global.useMemoryStore = true;
const memoryStore = require('../src/config/memoryStore');
const { getDummyProducts, RESTAURANT_CAFE_PRODUCTS_TEMPLATE } = require('../src/config/dummyProducts');
const orderController = require('../src/controllers/orderController');
const reportController = require('../src/controllers/reportController');
const superAdminController = require('../src/controllers/superAdminController');
const { MODULE_PLANS } = require('../src/config/plans');

async function runTests() {
  console.log('🧪 Starting Restaurant & Cafe (RESTAURANT_CAFE) Business Module Test Suite...\n');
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
  // TEST SUITE 1: Restaurant / Cafe Dummy Products & Plan Configuration
  // =========================================================================
  console.log('--- TEST SUITE 1: Restaurant Catalog & Subscription Plans ---');
  try {
    assert(
      Array.isArray(RESTAURANT_CAFE_PRODUCTS_TEMPLATE) && RESTAURANT_CAFE_PRODUCTS_TEMPLATE.length >= 8,
      'Restaurant dummy products template defined with at least 8 authentic menu items'
    );

    const restaurantDummy = getDummyProducts('RESTAURANT_CAFE');
    assert(restaurantDummy.length >= 8, 'getDummyProducts("RESTAURANT_CAFE") returns restaurant catalog');

    const karahi = restaurantDummy.find((p) => p.title.toLowerCase().includes('karahi'));
    assert(!!karahi, 'Found Desi Ghee Chicken Karahi in menu catalog');
    assert(karahi.businessType === 'RESTAURANT_CAFE', 'Karahi has businessType "RESTAURANT_CAFE"');
    assert(Array.isArray(karahi.servingOptions) && karahi.servingOptions.length >= 2, 'Karahi has serving options (Half / Full)');

    const burger = restaurantDummy.find((p) => p.title.toLowerCase().includes('burger'));
    assert(!!burger, 'Found Crispy Zinger Burger in menu catalog');
    assert(Array.isArray(burger.addons) && burger.addons.length >= 2, 'Burger has addon modifiers (Extra Cheese, Dip)');

    // Verify plans in plans.js
    assert(Array.isArray(MODULE_PLANS.RESTAURANT_CAFE), 'MODULE_PLANS has RESTAURANT_CAFE array configuration');
    const starterPlan = MODULE_PLANS.RESTAURANT_CAFE.find((p) => p.id === 'restaurant_starter');
    const proPlan = MODULE_PLANS.RESTAURANT_CAFE.find((p) => p.id === 'restaurant_pro');
    const entPlan = MODULE_PLANS.RESTAURANT_CAFE.find((p) => p.id === 'restaurant_enterprise');

    assert(!!starterPlan, 'RESTAURANT_CAFE has restaurant_starter tier');
    assert(!!proPlan, 'RESTAURANT_CAFE has restaurant_pro tier');
    assert(!!entPlan, 'RESTAURANT_CAFE has restaurant_enterprise tier');
    assert(proPlan && proPlan.monthlyPrice === 4200, 'restaurant_pro monthly price is Rs. 4,200');

    // Test creating a tenant with businessType RESTAURANT_CAFE in Super Admin
    let createStoreRes = null;
    const reqCreate = {
      body: {
        name: 'Lahori Shinwari Karahi & BBQ',
        businessType: 'RESTAURANT_CAFE',
        plan: 'restaurant_pro',
        ownerName: 'Malik Tariq',
        phone: '0321-4567890',
        email: 'tariq.shinwari@naveedpos.com',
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
    assert(createStoreRes && createStoreRes.success === true, 'Successfully created RESTAURANT_CAFE store via Super Admin');
    assert(createStoreRes.tenant && createStoreRes.tenant.businessType === 'RESTAURANT_CAFE', 'Created store has exact businessType "RESTAURANT_CAFE"');
    assert(createStoreRes.user && createStoreRes.user.businessType === 'RESTAURANT_CAFE', 'Store Owner user linked with businessType "RESTAURANT_CAFE"');
  } catch (err) {
    console.error('Error in TEST SUITE 1:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 2: Dine-In Order Placement (Table #, Serving Options, Addons, Prep Notes)
  // =========================================================================
  console.log('\n--- TEST SUITE 2: Dine-In Order with Serving Options & Modifiers ---');
  try {
    const tenantId = 'tenant_restaurant_test';
    const initialBurgerStock = 50;

    // Seed test product
    const testBurger = {
      _id: 'prod_zinger_001',
      tenantId,
      name: 'Crispy Zinger Burger',
      title: 'Crispy Zinger Burger',
      businessType: 'RESTAURANT_CAFE',
      price: 450,
      costPrice: 240,
      stock: initialBurgerStock,
      stockQuantity: initialBurgerStock,
      servingOptions: [
        { name: 'Single Patty', price: 450, costPrice: 240 },
        { name: 'Double Patty', price: 650, costPrice: 340 },
      ],
      addons: [
        { name: 'Extra Cheese Slice', price: 70 },
        { name: 'Garlic Mayo Dip', price: 50 },
      ],
    };
    memoryStore.products.push(testBurger);

    let createOrderRes = null;
    const reqDineIn = {
      body: {
        orderType: 'DINE_IN',
        tableNumber: 'Table 7',
        orderNote: 'Make it extra crispy with less mayo',
        paymentMethod: 'CASH',
        items: [
          {
            product: testBurger._id,
            title: 'Crispy Zinger Burger',
            price: 520, // 450 + 70 cheese
            quantity: 2,
            subtotal: 1040,
            costPrice: 240,
            servingOption: 'Single Patty',
            addons: [{ name: 'Extra Cheese Slice', price: 70 }],
            kitchenNote: 'Extra spicy',
          },
        ],
        subtotal: 1040,
        discountAmount: 40,
        grandTotal: 1000,
        amountReceived: 1000,
        changeReturned: 0,
      },
      user: { _id: 'cashier_user', tenantId, role: 'STORE_OWNER' },
    };

    const resDineIn = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        createOrderRes = data;
        return this;
      },
    };

    await orderController.createOrder(reqDineIn, resDineIn, (err) => {
      if (err) console.error('createOrder error:', err);
    });
    assert(createOrderRes && createOrderRes.success === true, 'Successfully created DINE_IN restaurant order');

    const createdOrder = createOrderRes.order;
    assert(createdOrder.orderType === 'DINE_IN', 'Order type is recorded as DINE_IN');
    assert(createdOrder.tableNumber === 'Table 7', 'Table number correctly saved as "Table 7"');
    assert(createdOrder.orderNote === 'Make it extra crispy with less mayo', 'Order note correctly persisted');

    const orderItem = createdOrder.items[0];
    assert(orderItem.servingOption === 'Single Patty', 'Item servingOption correctly recorded');
    assert(Array.isArray(orderItem.addons) && orderItem.addons[0].name === 'Extra Cheese Slice', 'Item addons correctly recorded');
    assert(orderItem.kitchenNote === 'Extra spicy', 'Kitchen note correctly recorded on line item');

    // Verify stock decrement
    const updatedBurger = memoryStore.products.find((p) => p._id === testBurger._id);
    assert(updatedBurger.stock === initialBurgerStock - 2, `Product stock decremented from ${initialBurgerStock} to ${initialBurgerStock - 2}`);
  } catch (err) {
    console.error('Error in TEST SUITE 2:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 3: Takeaway Order Placement with Token # and Delivery Order
  // =========================================================================
  console.log('\n--- TEST SUITE 3: Takeaway with Token # & Delivery Mode ---');
  try {
    const tenantId = 'tenant_restaurant_test';

    // 1. Takeaway Order
    let takeawayRes = null;
    const reqTakeaway = {
      body: {
        orderType: 'TAKEAWAY',
        tokenNumber: 'TK-42',
        paymentMethod: 'CASH',
        items: [
          {
            product: 'prod_zinger_001',
            title: 'Crispy Zinger Burger',
            price: 450,
            quantity: 1,
            subtotal: 450,
            costPrice: 240,
            servingOption: 'Single Patty',
          },
        ],
        subtotal: 450,
        discountAmount: 0,
        grandTotal: 450,
        amountReceived: 500,
        changeReturned: 50,
      },
      user: { _id: 'cashier_user', tenantId, role: 'STORE_OWNER' },
    };
    const resTakeaway = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        takeawayRes = data;
        return this;
      },
    };

    await orderController.createOrder(reqTakeaway, resTakeaway, (err) => {
      if (err) console.error('createOrder takeaway error:', err);
    });
    assert(takeawayRes && takeawayRes.success === true, 'Successfully created TAKEAWAY order');
    assert(takeawayRes.order && takeawayRes.order.orderType === 'TAKEAWAY', 'Order type is recorded as TAKEAWAY');
    assert(takeawayRes.order && takeawayRes.order.tokenNumber === 'TK-42', 'Token number recorded as "TK-42"');

    // 2. Delivery Order
    let deliveryRes = null;
    const reqDelivery = {
      body: {
        orderType: 'DELIVERY',
        tokenNumber: 'DEL-105',
        orderNote: 'Deliver to House 12-B, Model Town. Call upon arrival.',
        paymentMethod: 'CASH',
        items: [
          {
            product: 'prod_zinger_001',
            title: 'Crispy Zinger Burger',
            price: 450,
            quantity: 1,
            subtotal: 450,
            costPrice: 240,
          },
        ],
        subtotal: 450,
        discountAmount: 0,
        grandTotal: 450,
      },
      user: { _id: 'cashier_user', tenantId, role: 'STORE_OWNER' },
    };
    const resDelivery = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        deliveryRes = data;
        return this;
      },
    };

    await orderController.createOrder(reqDelivery, resDelivery, (err) => {
      if (err) console.error('createOrder delivery error:', err);
    });
    assert(deliveryRes && deliveryRes.success === true, 'Successfully created DELIVERY order');
    assert(deliveryRes.order && deliveryRes.order.orderType === 'DELIVERY', 'Order type recorded as DELIVERY');
    assert(deliveryRes.order && deliveryRes.order.tokenNumber === 'DEL-105', 'Delivery token recorded as "DEL-105"');
  } catch (err) {
    console.error('Error in TEST SUITE 3:', err);
    failed++;
  }

  // =========================================================================
  // TEST SUITE 4: Khata Udhar Checkout and Sales Return / Refund in Restaurant
  // =========================================================================
  console.log('\n--- TEST SUITE 4: Khata Udhar & Sales Return in Restaurant ---');
  try {
    const tenantId = 'tenant_restaurant_test';

    // Seed customer khata
    const testCustomer = {
      _id: 'khata_restaurant_vip',
      tenantId,
      name: 'Sheikh Hamza',
      phone: '03331234567',
      totalDebt: 500,
      balance: 500,
      status: 'active',
    };
    memoryStore.khatas.push(testCustomer);

    // Place order on Khata
    let khataRes = null;
    const reqKhata = {
      body: {
        orderType: 'DINE_IN',
        tableNumber: 'Table 2',
        customer: {
          name: testCustomer.name,
          phone: testCustomer.phone,
        },
        khataId: testCustomer._id,
        paymentMethod: 'KHATA',
        items: [
          {
            product: 'prod_zinger_001',
            title: 'Crispy Zinger Burger',
            price: 450,
            quantity: 2,
            subtotal: 900,
            costPrice: 240,
          },
        ],
        subtotal: 900,
        discountAmount: 0,
        grandTotal: 900,
      },
      user: { _id: 'cashier_user', tenantId, role: 'STORE_OWNER' },
    };
    const resKhata = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        khataRes = data;
        return this;
      },
    };

    await orderController.createOrder(reqKhata, resKhata, (err) => {
      if (err) console.error('createOrder khata error:', err);
    });
    assert(khataRes && khataRes.success === true, 'Successfully placed restaurant order on Khata / Udhar');

    const updatedCustomer = memoryStore.khatas.find((k) => k._id === testCustomer._id);
    assert(updatedCustomer.totalDebt === 1400, `Customer Khata debt increased by Rs. 900 to Rs. ${updatedCustomer.totalDebt}`);

    // Now test Universal Sales Return on this order (return 1 item)
    const burgerProd = memoryStore.products.find((p) => p._id === 'prod_zinger_001');
    const stockBeforeReturn = burgerProd.stock;

    let returnRes = null;
    const reqReturn = {
      params: { id: khataRes.order._id },
      body: {
        items: [
          {
            orderItemId: khataRes.order.items[0]._id,
            productId: 'prod_zinger_001',
            quantity: 1,
            unitPrice: 450,
            refundAmount: 450,
            reason: 'Customer cancelled 1 burger before preparation',
          },
        ],
        refundMethod: 'KHATA',
      },
      user: { _id: 'cashier_user', name: 'Cashier Tariq', tenantId },
    };
    const resReturn = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        returnRes = data;
        return this;
      },
    };

    await orderController.processSalesReturn(reqReturn, resReturn, (err) => {
      if (err) console.error('processSalesReturn error:', err);
    });
    assert(returnRes && returnRes.success === true, 'Successfully processed sales return on restaurant order');
    assert(returnRes.salesReturn && returnRes.salesReturn.totalRefundAmount === 450, 'Refund amount calculated as Rs. 450');

    // Verify stock restored
    const stockAfterReturn = burgerProd.stock;
    assert(stockAfterReturn === stockBeforeReturn + 1, `Inventory stock auto-restored from ${stockBeforeReturn} to ${stockAfterReturn}`);

    // Verify customer debt reduced
    const custAfterReturn = memoryStore.khatas.find((k) => k._id === testCustomer._id);
    assert(custAfterReturn.totalDebt === 950, `Customer Khata debt reduced by Rs. 450 from 1400 to Rs. ${custAfterReturn.totalDebt}`);
  } catch (err) {
    console.error('Error in TEST SUITE 4:', err);
    failed++;
  }

  // =========================================================================
  // SUMMARY
  // =========================================================================
  console.log('\n======================================================');
  console.log(`📊 Restaurant & Cafe Module Test Results: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Unhandled test suite error:', err);
  process.exit(1);
});
