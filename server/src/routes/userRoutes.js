const express = require('express');
const router = express.Router();
const {
  getUsers,
  createUser,
  updateUser,
  resetStaffPassword,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const tenantGuard = require('../middleware/tenantGuard');

router.use(protect);
router.use(tenantGuard);
router.use(authorize('STORE_ADMIN', 'STORE_OWNER', 'ADMIN'));

router.route('/').get(getUsers).post(createUser);
router.route('/:id').put(updateUser).delete(deleteUser);
router.put('/:id/reset-password', resetStaffPassword);
router.patch('/:id/reset-password', resetStaffPassword);

module.exports = router;
