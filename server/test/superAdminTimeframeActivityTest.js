/**
 * Verification test for NaveedPOS Super Admin Console Timeframe & Recent Activity Feed
 */
global.useMemoryStore = true;
const assert = require('assert');
const memoryStore = require('../src/config/memoryStore');
const { getGlobalMetrics, getRecentActivities } = require('../src/controllers/superAdminController');

async function runSuperAdminTimeframeTests() {
  console.log('--- STARTING SUPER ADMIN TIMEFRAME & ACTIVITY FEED TESTS ---');
  await memoryStore.init();

  const periods = ['today', 'weekly', 'monthly', 'yearly'];

  for (const period of periods) {
    console.log(`\nTesting timeframe: '${period}'...`);
    let capturedRes = null;
    const req = {
      query: { period },
      user: { role: 'SUPER_ADMIN', email: 'web.naveedkhan@gmail.com' },
    };
    const res = {
      json: (data) => {
        capturedRes = data;
        return data;
      },
      status: (code) => res,
    };
    const next = (err) => {
      if (err) throw err;
    };

    await getGlobalMetrics(req, res, next);

    assert(capturedRes, 'Response must be returned');
    assert.strictEqual(capturedRes.success, true, 'Response must be success: true');
    assert(capturedRes.metrics, 'Metrics object must exist');
    assert.strictEqual(capturedRes.metrics.timeframe.period, period, `Timeframe period must match ${period}`);
    assert(Array.isArray(capturedRes.metrics.timeframe.chartData), 'timeframe.chartData must be an array');
    assert(capturedRes.metrics.timeframe.chartData.length > 0, 'timeframe.chartData must have points');
    assert(Array.isArray(capturedRes.metrics.recentActivities), 'recentActivities must be an array');

    console.log(`  ✓ Period '${period}' label: ${capturedRes.metrics.timeframe.periodLabel}`);
    console.log(`  ✓ Chart points: ${capturedRes.metrics.timeframe.chartData.length}`);
    console.log(`  ✓ Activity items: ${capturedRes.metrics.recentActivities.length}`);
    console.log(`  ✓ Period Revenue: ${capturedRes.metrics.timeframe.periodRevenueFormatted}`);

    // Verify structured schema of activities
    if (capturedRes.metrics.recentActivities.length > 0) {
      const sample = capturedRes.metrics.recentActivities[0];
      assert(sample.id, 'Activity must have id');
      assert(sample.timestamp, 'Activity must have timestamp');
      assert(sample.formattedTime, 'Activity must have formattedTime');
      assert(sample.tenantName, 'Activity must have tenantName');
      assert(sample.businessType, 'Activity must have businessType');
      assert(sample.businessTypeBadge, 'Activity must have businessTypeBadge');
      assert(sample.eventType, 'Activity must have eventType');
      assert(sample.eventLabel, 'Activity must have eventLabel');
      assert(sample.amountDisplay, 'Activity must have amountDisplay');
      assert(sample.status, 'Activity must have status');
      assert(sample.statusBadge, 'Activity must have statusBadge');
      console.log(`  ✓ Verified structured activity record: [${sample.formattedTime}] ${sample.tenantName} (${sample.businessType}) - ${sample.eventLabel} - ${sample.amountDisplay} [${sample.statusLabel}]`);
    }
  }

  // Test dedicated getRecentActivities handler
  console.log('\nTesting dedicated getRecentActivities handler...');
  let activityRes = null;
  const actReq = {
    query: { period: 'monthly', limit: 5 },
    user: { role: 'SUPER_ADMIN', email: 'web.naveedkhan@gmail.com' },
  };
  const actRes = {
    json: (data) => {
      activityRes = data;
      return data;
    },
    status: (code) => actRes,
  };
  await getRecentActivities(actReq, actRes, (err) => { if (err) throw err; });

  assert(activityRes && activityRes.success, 'Activity handler must return success');
  assert(Array.isArray(activityRes.activities), 'activities array must exist');
  assert(activityRes.activities.length <= 5, 'activities must respect limit');
  console.log(`  ✓ Successfully fetched ${activityRes.activities.length} filtered activities`);

  console.log('\n--- ALL SUPER ADMIN TIMEFRAME & ACTIVITY FEED TESTS PASSED! ---');
}

runSuperAdminTimeframeTests().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
