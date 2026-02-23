const Product = require('../models/Product');
const Shop    = require('../models/Shop');

// MongoDB does NOT allow $near combined with $or or $text in the same query.
// Solution: first fetch nearby shop IDs, then use $in for the main filter.
const getNearbyShopIds = async (lat, lng, radiusKm) => {
  const shops = await Shop.find({
    isActive: true,
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
        $maxDistance: Number(radiusKm) * 1000,
      },
    },
  }).select('_id');
  return shops.map(s => s._id);
};

exports.searchProducts = async (req, res, next) => {
  try {
    const { q, lat, lng, radius = 10, category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;

    if (!q) return res.json({ success: true, data: [] });

    // Build product filter using $text (no $near here)
    const filter = { isAvailable: true, $text: { $search: q } };
    if (category)  filter.category    = new RegExp(category, 'i');
    if (minPrice)  filter.price       = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice)  filter.price       = { ...filter.price, $lte: Number(maxPrice) };

    // If location given: get nearby shop IDs first, then filter products by those shops
    if (lat && lng) {
      const ids = await getNearbyShopIds(lat, lng, radius);
      filter.shop = { $in: ids };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter, { score: { $meta: 'textScore' } })
        .populate('shop', 'shopName location.address location.city shopImage isActive paymentMethods')
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: products.filter(p => p.shop?.isActive !== false),
    });
  } catch (error) {
    next(error);
  }
};

exports.searchShops = async (req, res, next) => {
  try {
    const { q, lat, lng, radius = 10, category, page = 1, limit = 12 } = req.query;

    // Step 1: if location given, get nearby IDs via $near (separate query)
    let nearbyIds = null;
    if (lat && lng) {
      nearbyIds = await getNearbyShopIds(lat, lng, radius);
    }

    // Step 2: build main filter WITHOUT $near
    const filter = { isActive: true };
    if (nearbyIds)  filter._id      = { $in: nearbyIds };
    if (category)   filter.category = category;
    if (q) {
      // $or is safe here because there is no $near in this query
      filter.$or = [
        { shopName:    new RegExp(q, 'i') },
        { description: new RegExp(q, 'i') },
        { category:    new RegExp(q, 'i') },
      ];
    }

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
  } catch (error) {
    next(error);
  }
};

exports.globalSearch = async (req, res, next) => {
  try {
    const { q, lat, lng, radius = 10 } = req.query;
    if (!q) return res.json({ success: true, shops: [], products: [] });

    // Step 1: get nearby shop IDs if location provided
    let nearbyIds = null;
    if (lat && lng) {
      nearbyIds = await getNearbyShopIds(lat, lng, radius);
    }

    // Step 2: shop filter - no $near, use $in instead
    const shopFilter = { isActive: true };
    if (nearbyIds) shopFilter._id = { $in: nearbyIds };
    shopFilter.$or = [
      { shopName: new RegExp(q, 'i') },
      { category: new RegExp(q, 'i') },
    ];

    // Step 3: product filter - no $near, use $in instead
    const productFilter = { isAvailable: true, $text: { $search: q } };
    if (nearbyIds) productFilter.shop = { $in: nearbyIds };

    const [shops, products] = await Promise.all([
      Shop.find(shopFilter).limit(5),
      Product.find(productFilter, { score: { $meta: 'textScore' } })
        .populate('shop', 'shopName')
        .sort({ score: { $meta: 'textScore' } })
        .limit(5),
    ]);

    res.json({ success: true, shops, products });
  } catch (error) {
    next(error);
  }
};
