const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema(
  {
    size: {
      type: String, // e.g., '7', '8', '9' or 'S', 'M', 'L' or '50ml', '100ml'
      default: '',
      trim: true,
    },
    color: {
      type: String, // e.g., 'Black', 'White', 'Brown' or Shade 'Fair 01'
      default: '',
      trim: true,
    },
    shade: {
      type: String, // Cosmetics shade e.g., 'Ivory 01', 'Matte Ruby 205'
      default: '',
      trim: true,
    },
    sku: {
      type: String,
      default: '',
      trim: true,
      uppercase: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, 'Variant stock cannot be negative'],
      alias: 'stockQuantity',
    },
    price: {
      type: Number,
      alias: 'salePrice',
    },
    costPrice: {
      type: Number,
      default: 0,
      min: [0, 'Variant cost price cannot be negative'],
    },
  },
  { _id: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Harmonize variant aliases in JSON/Object output
variantSchema.post('init', function () {
  if (this.stockQuantity === undefined && this.stock !== undefined) {
    this.stockQuantity = this.stock;
  }
  if (this.stock === undefined && this.stockQuantity !== undefined) {
    this.stock = this.stockQuantity;
  }
});

const productSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [120, 'Name cannot exceed 120 characters'],
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      index: true,
    },
    barcode: {
      type: String,
      required: [true, 'Barcode / SKU is required'],
      trim: true,
      uppercase: true,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
    },
    costPrice: {
      type: Number,
      default: 0,
      min: [0, 'Cost price cannot be negative'],
    },
    salePrice: {
      type: Number,
      required: [true, 'Sale price is required'],
      min: [0, 'Sale price must be positive'],
    },
    price: {
      type: Number,
      min: [0, 'Price must be positive'],
    },
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    stockQuantity: {
      type: Number,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    minStockAlert: {
      type: Number,
      default: 5,
      min: [0, 'Minimum stock threshold cannot be negative'],
    },
    lowStockAlert: {
      type: Number,
      default: 5,
      min: [0, 'Low stock threshold cannot be negative'],
    },
    brand: {
      type: String,
      default: '',
      trim: true,
    },
    manufacturer: {
      type: String,
      default: '',
      trim: true,
    },
    shade: {
      type: String,
      default: '',
      trim: true,
    },
    articleCode: {
      type: String,
      default: '',
      trim: true,
    },
    color: {
      type: String,
      default: '',
      trim: true,
    },
    soleMaterial: {
      type: String,
      default: '',
      trim: true,
    },
    genderFit: {
      type: String,
      default: '',
      trim: true,
    },
    fabric: {
      type: String,
      default: '',
      trim: true,
    },
    piecesSet: {
      type: String,
      default: '',
      trim: true,
    },
    fragranceType: {
      type: String,
      default: '',
      trim: true,
    },
    scentNotes: {
      type: String,
      default: '',
      trim: true,
    },
    volumeWeight: {
      type: String,
      default: '',
      trim: true,
    },
    batchNumber: {
      type: String,
      default: '',
      trim: true,
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    // Pharmacy & Medical Store fields
    genericName: {
      type: String,
      default: '',
      trim: true,
      alias: 'formulaName',
    },
    strength: {
      type: String,
      default: '',
      trim: true,
    },
    packType: {
      type: String,
      default: 'Box',
      trim: true,
    },
    stripsPerBox: {
      type: Number,
      default: 1,
      min: [1, 'Strips per box must be at least 1'],
    },
    tabletsPerStrip: {
      type: Number,
      default: 1,
      min: [1, 'Tablets per strip must be at least 1'],
    },
    boxPrice: {
      type: Number,
      default: 0,
      min: [0, 'Box price cannot be negative'],
    },
    stripPrice: {
      type: Number,
      default: 0,
      min: [0, 'Strip price cannot be negative'],
    },
    loosePrice: {
      type: Number,
      default: 0,
      min: [0, 'Loose price cannot be negative'],
    },
    maxDiscountPercent: {
      type: Number,
      default: 0,
      min: [0, 'Discount cap cannot be negative'],
      max: [100, 'Discount cap cannot exceed 100%'],
    },
    businessType: {
      type: String,
      enum: ['FOOTWEAR', 'GARMENTS', 'GENERAL_STORE', 'SUPERMARKET', 'PERFUME', 'COSMETICS', 'RESTAURANT_CAFE', 'PHARMACY', 'WHOLESALE'],
      default: 'GENERAL_STORE',
      index: true,
    },
    // Restaurant & Cafe tailored fields
    servingOptions: [
      {
        name: { type: String, default: '' },
        price: { type: Number, default: 0 },
        costPrice: { type: Number, default: 0 },
      },
    ],
    addons: [
      {
        name: { type: String, default: '' },
        price: { type: Number, default: 0 },
      },
    ],
    prepTimeMinutes: {
      type: Number,
      default: 15,
    },
    kitchenStation: {
      type: String,
      default: '',
      trim: true,
    },
    kitchenNote: {
      type: String,
      default: '',
      trim: true,
    },
    variants: [variantSchema],
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&auto=format&fit=crop',
      alias: 'imageUrl',
    },
    unitType: {
      type: String,
      enum: [
        'piece',
        'kg',
        'gram',
        'liter',
        'pack',
        'carton',
        'dozen',
        'card',
        'box',
        'bottle',
        'tube',
        'set',
        'pair',
        'ml',
        'tola',
        'strip',
        'sachet',
        'bale',
        'bundle',
        'portion',
        'plate',
      ],
      default: 'piece',
    },
    allowFractional: {
      type: Boolean,
      default: false,
    },
    cartonSize: {
      type: Number,
      default: 1,
      min: [1, 'Carton size must be at least 1'],
    },
    piecesPerCarton: {
      type: Number,
      default: 1,
      min: [1, 'Pieces per carton must be at least 1'],
    },
    cartonPrice: {
      type: Number,
      default: 0,
      min: [0, 'Carton price cannot be negative'],
    },
    wholesalePrice: {
      type: Number,
      default: 0,
      min: [0, 'Wholesale price cannot be negative'],
    },
    retailPrice: {
      type: Number,
      default: 0,
      min: [0, 'Retail price cannot be negative'],
    },
    wholesalePiecePrice: {
      type: Number,
      default: 0,
      min: [0, 'Wholesale piece price cannot be negative'],
    },
    retailCartonPrice: {
      type: Number,
      default: 0,
      min: [0, 'Retail carton price cannot be negative'],
    },
    minOrderQty: {
      type: Number,
      default: 1,
      min: [1, 'Minimum order quantity must be at least 1'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    moduleMetadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    schemaVersion: {
      type: Number,
      default: 1,
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        // Guarantee dual-access for all clients and legacy controllers
        ret.title = ret.title || ret.name;
        ret.name = ret.name || ret.title;
        ret.sku = ret.sku || ret.barcode;
        ret.barcode = ret.barcode || ret.sku;
        ret.price = ret.price !== undefined ? ret.price : ret.salePrice;
        ret.salePrice = ret.salePrice !== undefined ? ret.salePrice : ret.price;
        ret.stockQuantity = ret.stockQuantity !== undefined ? ret.stockQuantity : ret.stock;
        ret.stock = ret.stock !== undefined ? ret.stock : ret.stockQuantity;
        ret.lowStockAlert = ret.lowStockAlert !== undefined ? ret.lowStockAlert : ret.minStockAlert;
        ret.minStockAlert = ret.minStockAlert !== undefined ? ret.minStockAlert : ret.lowStockAlert;
        if (Array.isArray(ret.variants)) {
          ret.variants = ret.variants.map((v) => ({
            ...v,
            stockQuantity: v.stockQuantity !== undefined ? v.stockQuantity : v.stock,
            stock: v.stock !== undefined ? v.stock : v.stockQuantity,
            price: v.price !== undefined ? v.price : ret.price,
          }));
        }
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.title = ret.title || ret.name;
        ret.name = ret.name || ret.title;
        ret.sku = ret.sku || ret.barcode;
        ret.barcode = ret.barcode || ret.sku;
        ret.price = ret.price !== undefined ? ret.price : ret.salePrice;
        ret.salePrice = ret.salePrice !== undefined ? ret.salePrice : ret.price;
        ret.stockQuantity = ret.stockQuantity !== undefined ? ret.stockQuantity : ret.stock;
        ret.stock = ret.stock !== undefined ? ret.stock : ret.stockQuantity;
        ret.lowStockAlert = ret.lowStockAlert !== undefined ? ret.lowStockAlert : ret.minStockAlert;
        ret.minStockAlert = ret.minStockAlert !== undefined ? ret.minStockAlert : ret.lowStockAlert;
        return ret;
      },
    },
  }
);

// Synchronize dual-property fields before validation so MongoDB BSON always saves both
productSchema.pre('validate', function (next) {
  if (!this.barcode && this.sku) {
    this.barcode = this.sku;
  }
  if (!this.sku && this.barcode) {
    this.sku = this.barcode;
  }
  if (!this.name && this.title) {
    this.name = this.title;
  }
  if (!this.title && this.name) {
    this.title = this.name;
  }
  if (this.salePrice === undefined && this.price !== undefined) {
    this.salePrice = this.price;
  }
  if (this.price === undefined && this.salePrice !== undefined) {
    this.price = this.salePrice;
  }
  if (this.stock === undefined && this.stockQuantity !== undefined) {
    this.stock = this.stockQuantity;
  }
  if (this.stockQuantity === undefined && this.stock !== undefined) {
    this.stockQuantity = this.stock;
  }
  if (this.minStockAlert === undefined && this.lowStockAlert !== undefined) {
    this.minStockAlert = this.lowStockAlert;
  }
  if (this.lowStockAlert === undefined && this.minStockAlert !== undefined) {
    this.lowStockAlert = this.minStockAlert;
  }
  next();
});

// Virtual property to check if low stock
productSchema.virtual('isLowStock').get(function () {
  const currentStock = this.stock !== undefined ? this.stock : (this.stockQuantity || 0);
  const minAlert = this.minStockAlert !== undefined ? this.minStockAlert : (this.lowStockAlert || 5);
  return currentStock <= minAlert;
});

// Compound indexes: Barcode must be unique per tenant
productSchema.index({ tenantId: 1, barcode: 1 }, { unique: true });
productSchema.index({ tenantId: 1, businessType: 1 });
productSchema.index({ tenantId: 1, category: 1 });
productSchema.index({ tenantId: 1, status: 1 });
productSchema.index({ tenantId: 1, name: 'text', barcode: 'text', sku: 'text' });

module.exports = mongoose.model('Product', productSchema);
