const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // Mongoose bad ObjectId / CastError
  if (err.name === 'CastError') {
    message = `Resource not found with id of ${err.value}`;
    statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const keys = Object.keys(err.keyValue || {});
    // When a tenant-scoped compound index fails (e.g., { tenantId: 1, barcode: 1 }),
    // the duplicated entity is NOT the tenantId, but the product's barcode/sku/name.
    const duplicateField = keys.find((k) => k !== 'tenantId') || keys[0] || 'Field';
    const duplicateValue = err.keyValue ? err.keyValue[duplicateField] : '';

    if (duplicateField === 'barcode' || duplicateField === 'sku') {
      message = `A product with barcode / SKU "${duplicateValue}" already exists in your store. Please use a unique barcode.`;
    } else if (duplicateField === 'email') {
      message = `An account with email "${duplicateValue}" already exists.`;
    } else {
      message = `Duplicate field value entered: ${duplicateField} '${duplicateValue}' already exists.`;
    }
    statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
    statusCode = 400;
  }

  res.status(statusCode).json({
    success: false,
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };
