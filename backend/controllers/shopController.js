const Shop    = require('../models/Shop');
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');

exports.getAllShops = async (req, res, next) => {
  try {
    const { category, city, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (category) filter.category = category;
    if (city) filter['location.city'] = new RegExp(city, 'i');

    const skip = (Number(page) - 1) * Number(limit);
    const [shops, total] = await Promise.all([
      Shop.find(filter)
        .populate('seller', 'name phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Shop.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: shops,
    });
  } catch (err) { next(err); }
};

exports.getShop = async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('seller', 'name phone email');
    if (!shop) return next(new ErrorResponse('Shop not found', 404));

    const products = await Product.find({ shop: shop._id, isAvailable: true }).sort({ createdAt: -1 });

    res.json({ success: true, data: { shop, products } });
  } catch (err) { next(err); }
};

// /nearby has to come before /:id in routes otherwise express matches 'nearby' as an id
exports.getNearbyShops = async (req, res, next) => {
  try {
    const { lat, lng, radius = 5, category } = req.query;

    if (!lat || !lng)
      return next(new ErrorResponse('Shop coordinates (lat & lng) are required', 400));

    const radiusInMeters = Number(radius) * 1000;

    const filter = {
      isActive: true,
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: radiusInMeters,
        },
      },
    };
    if (category) filter.category = category;

    const shops = await Shop.find(filter)
      .populate('seller', 'name phone')
      .limit(20);

    res.json({ success: true, count: shops.length, data: shops });
  } catch (err) { next(err); }
};

exports.getMyShop = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ seller: req.user.id });
    if (!shop) return next(new ErrorResponse('You have not registered a shop yet', 404));

    const products = await Product.find({ shop: shop._id }).sort({ createdAt: -1 });

    res.json({ success: true, data: { shop, products } });
  } catch (err) { next(err); }
};

exports.updateShop = async (req, res, next) => {
  try {
    let shop = await Shop.findById(req.params.id);
    if (!shop) return next(new ErrorResponse('Shop not found', 404));

    if (shop.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    const { shopName, description, category, address, city, pincode, latitude, longitude, cashOnDelivery } = req.body;

    const updateData = {};
    if (shopName)     updateData.shopName    = shopName;
    if (description)  updateData.description = description;
    if (category)     updateData.category    = category;

    if (latitude && longitude) {
      updateData.location = {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        address: address || shop.location.address,
        city:    city    || shop.location.city,
        pincode: pincode || shop.location.pincode,
      };
    } else if (address) {
      updateData['location.address'] = address;
      if (city)    updateData['location.city']    = city;
      if (pincode) updateData['location.pincode'] = pincode;
    }

    if (cashOnDelivery !== undefined)
      updateData['paymentMethods.cashOnDelivery'] = cashOnDelivery === 'true' || cashOnDelivery === true;

    if (req.files) {
     if (req.files.shopImage) updateData.shopImage                = req.files.shopImage[0].path;
if (req.files.qrCode)   updateData['paymentMethods.qrCode'] = req.files.qrCode[0].path;
    }

    shop = await Shop.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });

    res.json({ success: true, data: shop });
  } catch (err) { next(err); }
};

exports.toggleShopStatus = async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return next(new ErrorResponse('Shop not found', 404));

    if (shop.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    shop.isActive = !shop.isActive;
    await shop.save();

    res.json({
      success: true,
      data: shop,
      message: `Shop is now ${shop.isActive ? 'open' : 'closed'}`,
    });
  } catch (err) { next(err); }
};

exports.deleteShop = async (req, res, next) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return next(new ErrorResponse('Shop not found', 404));

    if (shop.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    // also delete all products belonging to this shop
    const Product = require('../models/Product');
    await Product.deleteMany({ shop: shop._id });

    await shop.deleteOne();

    res.json({ success: true, message: 'Shop deleted successfully' });
  } catch (err) { next(err); }
};
