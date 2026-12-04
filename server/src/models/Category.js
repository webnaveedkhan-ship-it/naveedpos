const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
    },
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      default: null,
      index: true,
    },
    businessType: {
      type: String,
      enum: ['GENERAL_STORE', 'SUPERMARKET', 'FOOTWEAR', 'GARMENTS', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE', 'PHARMACY', 'WHOLESALE'],
      default: 'GENERAL_STORE',
    },
    color: {
      type: String,
      default: '#3b82f6', // modern blue default
    },
    description: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.index({ name: 1, tenantId: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Category', categorySchema);
