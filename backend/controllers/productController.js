const Product = require('../models/Product');
const Shop    = require('../models/Shop');
const ErrorResponse = require('../utils/errorResponse');

exports.addProduct = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ seller: req.user.id });
    if (!shop) return next(new ErrorResponse('Register a shop first', 404));

    const { name, description, price, mrp, category, unit, stock } = req.body;

    let image = '';
    if (req.file) image = `/uploads/${req.file.filename}`;

    const product = await Product.create({
      seller: req.user.id,
      shop:   shop._id,
      name,
      description,
      price:  Number(price),
      mrp:    mrp ? Number(mrp) : undefined,
      category,
      image,
      unit,
      stock:  stock ? Number(stock) : 100,
    });

    res.status(201).json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ seller: req.user.id });
    if (!shop) return next(new ErrorResponse('Shop not found', 404));

    const products = await Product.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, data: products });
  } catch (err) { next(err); }
};

exports.getProductsByShop = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { shop: req.params.shopId, isAvailable: true };
    if (category) filter.category = new RegExp(category, 'i');

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: products.length, data: products });
  } catch (err) { next(err); }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('shop', 'shopName location paymentMethods isActive');
    if (!product) return next(new ErrorResponse('Product not found', 404));
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));

    if (product.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    const { name, description, price, mrp, category, unit, stock, isAvailable } = req.body;

    const updateData = {};
    if (name !== undefined)        updateData.name        = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined)       updateData.price       = Number(price);
    if (mrp !== undefined)         updateData.mrp         = mrp ? Number(mrp) : undefined;
    if (category !== undefined)    updateData.category    = category;
    if (unit !== undefined)        updateData.unit        = unit;
    if (stock !== undefined)       updateData.stock       = Number(stock);
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;
    if (req.file)                  updateData.image       = `/uploads/${req.file.filename}`;

    product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));

    if (product.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) { next(err); }
};

exports.toggleAvailability = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(new ErrorResponse('Product not found', 404));
    if (product.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    product.isAvailable = !product.isAvailable;
    await product.save();
    res.json({ success: true, data: product });
  } catch (err) { next(err); }
};
