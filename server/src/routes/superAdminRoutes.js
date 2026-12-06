const express = require('express');
const router = express.Router();
const { protect, superAdminOnly } = require('../middleware/authMiddleware');
const {
  getGlobalMetrics,
  getRecentActivities,
  getTenantsDirectory,
  createTenant,
  deleteTenant,
  updateTenantPlanAndLimits,
  updateTenantBusinessType,
  quickExtendSubscription,
  toggleStoreSuspension,
  toggleTenantAccessApproval,
  impersonateStore,
  purgeTenantData,
  getPaymentQueue,
  approvePayment,
  rejectPayment,
  reviewPayment,
  getBroadcasts,
  createOrUpdateBroadcast,
  deleteBroadcast,
  getAuditLogs,
  getPlansConfiguration,
  updatePlansConfiguration,
  getPlatformSettings,
  updatePlatformSettings,
} = require('../controllers/superAdminController');

// Strict Access Boundary: Reject unauthenticated or normal STORE_ADMIN users with 401/403
router.use(protect);
router.use(superAdminOnly);

// Prevent browser/CDN/proxy caching on real-time Super Admin telemetry, stores & payment queues
router.use((req, res, next) => {
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
    'Surrogate-Control': 'no-store',
  });
  next();
});

// Module A: Global SaaS Metrics & Financial Health
router.get('/metrics', getGlobalMetrics);
router.get('/stats', getGlobalMetrics); // Alias
router.get('/activity', getRecentActivities);
router.get('/activities', getRecentActivities); // Alias

// Module B: Tenant Management Directory & Actions
router.get('/tenants', getTenantsDirectory);
router.post('/tenants', createTenant);
router.delete('/tenants/:id', deleteTenant);
router.put('/tenants/:id/plan', updateTenantPlanAndLimits);
router.patch('/tenants/:id/subscription', updateTenantPlanAndLimits); // Alias
router.put('/tenants/:id/business-type', updateTenantBusinessType);
router.patch('/tenants/:id/business-type', updateTenantBusinessType); // Alias
router.put('/tenants/:id/extend', quickExtendSubscription);
router.put('/tenants/:id/status', toggleStoreSuspension);
router.patch('/tenants/:id/status', toggleStoreSuspension); // Alias
router.put('/tenants/:id/approval', toggleTenantAccessApproval);
router.patch('/tenants/:id/approval', toggleTenantAccessApproval); // Alias
router.post('/tenants/:id/impersonate', impersonateStore);
router.post('/tenants/:id/purge-data', purgeTenantData); // Hard Reset / Data Purge

// Module C: Manual Subscription Payment Approval Queue
router.get('/payments', getPaymentQueue);
router.put('/payments/:id/approve', approvePayment);
router.put('/payments/:id/reject', rejectPayment);
router.patch('/payments/:id/review', reviewPayment); // Unified review

// Module D: Global System Broadcast Notifications
router.get('/broadcast', getBroadcasts);
router.post('/broadcast', createOrUpdateBroadcast);
router.delete('/broadcast/:id', deleteBroadcast);

// Module E: Platform Security & Master Audit Logs
router.get('/audit', getAuditLogs);

// Module F: Subscription Plans & Pricing Configuration
router.get('/plans', getPlansConfiguration);
router.put('/plans', updatePlansConfiguration);

// Module G: Global Platform Settings & Official Payment Accounts
router.get('/settings', getPlatformSettings);
router.put('/settings', updatePlatformSettings);

module.exports = router;
