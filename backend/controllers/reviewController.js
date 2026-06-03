const Review  = require('../models/Review');
const Order   = require('../models/Order');
const ErrorResponse = require('../utils/errorResponse');

exports.addReview = async (req, res, next) => {
  try {
    const { shopId, rating, comment } = req.body;

    if (!shopId || !rating)
      return next(new ErrorResponse('Shop ID and rating are required', 400));

    // only allow review if user actually received an order from this shop
    const hasOrdered = await Order.findOne({
      user: req.user.id,
      shop: shopId,
      orderStatus: 'delivered',
    });

    if (!hasOrdered)
      return next(new ErrorResponse('You can only review shops you have ordered from', 400));

    // upsert so user can edit their existing review without creating duplicates
    const review = await Review.findOneAndUpdate(
      { user: req.user.id, shop: shopId },
      { rating: Number(rating), comment },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    // upsert doesn't always trigger post-save hook so call manually
    await Review.calcAverageRating(review.shop);

    const populated = await review.populate('user', 'name');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    if (err.code === 11000)
      return next(new ErrorResponse('You have already reviewed this shop', 400));
    next(err);
  }
};

exports.getShopReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ shop: req.params.shopId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reviews.length, data: reviews });
  } catch (err) { next(err); }
};

exports.getMyReview = async (req, res, next) => {
  try {
    const review = await Review.findOne({ user: req.user.id, shop: req.params.shopId });
    res.json({ success: true, data: review || null });
  } catch (err) { next(err); }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return next(new ErrorResponse('Review not found', 404));
    if (review.user.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    await review.deleteOne();
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) { next(err); }
};
