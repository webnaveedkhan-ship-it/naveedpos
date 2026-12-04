const express = require('express');
const router = express.Router();
const {
  processSalesReturn,
  getAllSalesReturns,
  getSalesReturnById,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const tenantGuard = require('../middleware/tenantGuard');

router.use(protect);
router.use(tenantGuard);

router.route('/').post(processSalesReturn).get(getAllSalesReturns);
router.route('/:id').get(getSalesReturnById);

module.exports = router;
