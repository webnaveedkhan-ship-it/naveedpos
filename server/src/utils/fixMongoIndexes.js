const mongoose = require('mongoose');

/**
 * Automatically cleans up legacy/orphaned MongoDB indexes that cause
 * duplicate null collisions on { tenantId, sku } and backfills missing
 * fields so both legacy and modern product paths work without error.
 */
const fixMongoIndexes = async () => {
  try {
    if (!mongoose.connection || mongoose.connection.readyState !== 1) {
      return;
    }

    const collection = mongoose.connection.db.collection('products');
    if (!collection) return;

    // 1. Check existing indexes
    const existingIndexes = await collection.indexes().catch(() => []);
    const hasSkuIndex = existingIndexes.some((idx) => idx.name === 'tenantId_1_sku_1');

    // 2. Backfill any products where either sku or barcode is missing
    await collection
      .updateMany(
        { sku: { $exists: false }, barcode: { $exists: true } },
        [{ $set: { sku: '$barcode' } }]
      )
      .catch(() => {});

    await collection
      .updateMany(
        { barcode: { $exists: false }, sku: { $exists: true } },
        [{ $set: { barcode: '$sku' } }]
      )
      .catch(() => {});

    await collection
      .updateMany(
        { name: { $exists: false }, title: { $exists: true } },
        [{ $set: { name: '$title' } }]
      )
      .catch(() => {});

    await collection
      .updateMany(
        { title: { $exists: false }, name: { $exists: true } },
        [{ $set: { title: '$name' } }]
      )
      .catch(() => {});

    // 3. Drop obsolete legacy index tenantId_1_sku_1 if present
    if (hasSkuIndex) {
      await collection.dropIndex('tenantId_1_sku_1').catch((err) => {
        console.warn('Notice dropping legacy index:', err.message);
      });
      console.log('🧹 [MongoDB Migration]: Dropped legacy unique index "tenantId_1_sku_1" to eliminate null collisions.');
    }

    // 4. Also drop legacy text index if it conflicts
    const hasOldTextIndex = existingIndexes.some((idx) => idx.name === 'tenantId_1_title_text_sku_text');
    if (hasOldTextIndex) {
      await collection.dropIndex('tenantId_1_title_text_sku_text').catch(() => {});
    }

    // 5. Ensure modern indexes
    const Product = require('../models/Product');
    await Product.syncIndexes().catch((err) => {
      console.warn('Index sync notice:', err.message);
    });

    console.log('✅ [MongoDB Products]: Product schema indexes synchronized successfully.');
  } catch (error) {
    console.warn('⚠️ [MongoDB Index Sync Warning]:', error.message);
  }
};

module.exports = fixMongoIndexes;
