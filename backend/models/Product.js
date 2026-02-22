const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seller',
      required: true,
    },
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [100, 'Product name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    mrp: {
      type: Number,
      min: [0, 'MRP cannot be negative'],
    },
    category: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
      default: '',
    },
    unit: {
      type: String,
      default: 'piece',
      enum: ['piece', 'kg', 'gram', 'litre', 'ml', 'pack', 'dozen', 'box'],
    },
    stock: {
      type: Number,
      default: 100,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Full-text search index on name, description, category
productSchema.index({ name: 'text', description: 'text', category: 'text' });
productSchema.index({ shop: 1, isAvailable: 1 });

module.exports = mongoose.model('Product', productSchema);
