const mongoose = require('mongoose');

const returnedItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  sku: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  costPrice: {
    type: Number,
    default: 0,
  },
  size: {
    type: String,
    default: '',
  },
  color: {
    type: String,
    default: '',
  },
  shade: {
    type: String,
    default: '',
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Return quantity must be at least 1'],
  },
  subtotal: {
    type: Number,
    required: true,
  },
  reason: {
    type: String,
    default: 'Customer Return',
  },
});

const salesReturnSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    returnNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    order: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      index: true,
    },
    orderNumber: {
      type: String,
      required: true,
      index: true,
    },
    customer: {
      khataId: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
      },
      name: {
        type: String,
        default: 'Walk-in Customer',
      },
      phone: {
        type: String,
        default: '',
      },
    },
    items: [returnedItemSchema],
    totalRefundAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    totalCostRefunded: {
      type: Number,
      default: 0,
    },
    netProfitRefunded: {
      type: Number,
      default: 0,
    },
    refundMethod: {
      type: String,
      enum: ['CASH', 'KHATA_CREDIT', 'CARD', 'SPLIT', 'STORE_CREDIT'],
      default: 'CASH',
      uppercase: true,
    },
    originalPaymentMethod: {
      type: String,
      default: 'CASH',
      uppercase: true,
    },
    khataTransactionId: {
      type: String,
      default: null,
    },
    khataPreviousDebt: {
      type: Number,
      default: 0,
    },
    khataBalanceAfter: {
      type: Number,
      default: 0,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    processedByName: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

salesReturnSchema.index({ tenantId: 1, createdAt: -1 });
salesReturnSchema.index({ tenantId: 1, orderNumber: 1 });
salesReturnSchema.index({ tenantId: 1, returnNumber: 1 });

module.exports = mongoose.model('SalesReturn', salesReturnSchema);
