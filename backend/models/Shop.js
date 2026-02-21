const mongoose = require('mongoose');

const SHOP_CATEGORIES = [
  'grocery',
  'vegetables & fruits',
  'dairy & bakery',
  'meat & poultry',
  'electronics',
  'clothing & fashion',
  'hardware & tools',
  'pharmacy & health',
  'stationery & books',
  'restaurant & food',
  'beauty & cosmetics',
  'other',
];

const shopSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seller',
      required: true,
    },
    shopName: {
      type: String,
      required: [true, 'Shop name is required'],
      trim: true,
      maxlength: [100, 'Shop name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Shop category is required'],
      enum: SHOP_CATEGORIES,
    },
    shopImage: {
      type: String,
      default: '',
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      // GeoJSON: [longitude, latitude]
      coordinates: {
        type: [Number],
        required: [true, 'Shop coordinates are required'],
      },
      address: {
        type: String,
        required: [true, 'Shop address is required'],
      },
      city: {
        type: String,
      },
      pincode: {
        type: String,
      },
    },
    paymentMethods: {
      cashOnDelivery: {
        type: Boolean,
        default: true,
      },
      qrCode: {
        type: String,
        default: '',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// 2dsphere index for geospatial queries (nearby shop search)
shopSchema.index({ location: '2dsphere' });
shopSchema.index({ shopName: 'text', description: 'text' });

module.exports = mongoose.model('Shop', shopSchema);
module.exports.SHOP_CATEGORIES = SHOP_CATEGORIES;
