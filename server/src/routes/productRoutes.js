const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  getProductBySku,
  getLowStockProducts,
  quickRestock,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  seedDummyProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');
const tenantGuard = require('../middleware/tenantGuard');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);
router.use(tenantGuard);

// Demo Products Seeder
router.post('/seed-dummy', seedDummyProducts);
router.post('/seed', seedDummyProducts);

// Low Stock & Metadata
router.get('/low-stock', getLowStockProducts);
router.get('/meta/categories', getCategories);
router.post('/meta/categories', authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN'), createCategory);
router.get('/categories', getCategories);
router.post('/categories', authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN'), createCategory);
router.get('/sku/:sku', getProductBySku);

// Quick Inline Restock
router.patch('/:id/restock', authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN', 'CASHIER'), quickRestock);
router.post('/:id/restock', authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN', 'CASHIER'), quickRestock);

// Products CRUD
router
  .route('/')
  .get(getProducts)
  .post(authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN', 'CASHIER'), upload.single('image'), createProduct);

router
  .route('/:id')
  .get(getProductById)
  .put(authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN', 'CASHIER'), upload.single('image'), updateProduct)
  .delete(authorize('STORE_OWNER', 'STORE_ADMIN', 'ADMIN'), deleteProduct);

module.exports = router;
