const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shop',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [400, 'Comment cannot exceed 400 characters'],
    },
  },
  { timestamps: true }
);

// One review per user per shop
reviewSchema.index({ user: 1, shop: 1 }, { unique: true });

// After save/delete - recalculate shop's average rating
reviewSchema.statics.calcAverageRating = async function (shopId) {
  const result = await this.aggregate([
    { $match: { shop: shopId } },
    { $group: { _id: '$shop', avgRating: { $avg: '$rating' }, total: { $sum: 1 } } },
  ]);

  const Shop = require('./Shop');
  if (result.length > 0) {
    await Shop.findByIdAndUpdate(shopId, {
      rating:       Math.round(result[0].avgRating * 10) / 10,
      totalRatings: result[0].total,
    });
  } else {
    await Shop.findByIdAndUpdate(shopId, { rating: 0, totalRatings: 0 });
  }
};

reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.shop);
});

reviewSchema.post('deleteOne', { document: true, query: false }, function () {
  this.constructor.calcAverageRating(this.shop);
});

module.exports = mongoose.model('Review', reviewSchema);
