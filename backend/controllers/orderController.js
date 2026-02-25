const mongoose = require('mongoose');
const Order    = require('../models/Order');
const Product  = require('../models/Product');
const Shop     = require('../models/Shop');
const User     = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

exports.placeOrder = async (req, res, next) => {
  try {
    const { shopId, items, paymentMethod, deliveryAddress, notes } = req.body;

    if (!items || items.length === 0)
      return next(new ErrorResponse('No items in order', 400));

    const shop = await Shop.findById(shopId);
    if (!shop || !shop.isActive)
      return next(new ErrorResponse('Shop is not available', 404));

    if (paymentMethod === 'qr' && !shop.paymentMethods.qrCode)
      return next(new ErrorResponse('This shop does not support QR payment', 400));
    if (paymentMethod === 'cod' && !shop.paymentMethods.cashOnDelivery)
      return next(new ErrorResponse('This shop does not support Cash on Delivery', 400));

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isAvailable)
        return next(new ErrorResponse('Product is not available', 400));

      // make sure item belongs to the correct shop
      if (product.shop.toString() !== shopId)
        return next(new ErrorResponse('All items must be from the same shop', 400));

      const qty = Number(item.quantity) || 1;
      totalAmount += product.price * qty;
      orderItems.push({
        product:  product._id,
        name:     product.name,
        price:    product.price,
        quantity: qty,
        image:    product.image,
        unit:     product.unit,
      });
    }

    const order = await Order.create({
      user:    req.user.id,
      shop:    shopId,
      seller:  shop.seller,
      items:   orderItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      paymentMethod,
      deliveryAddress,
      notes,
    });

    // clear user's cart for this shop after order placed
    await User.findByIdAndUpdate(req.user.id, { $pull: { cart: { shop: shopId } } });

    // TODO: send notification to seller (email/SMS) - add later

    const populated = await Order.findById(order._id)
      .populate('shop',   'shopName location')
      .populate('seller', 'name phone');

    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate('shop', 'shopName location.address shopImage')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (err) { next(err); }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('shop',   'shopName location paymentMethods shopImage')
      .populate('seller', 'name phone')
      .populate('user',   'name phone email');

    if (!order) return next(new ErrorResponse('Order not found', 404));

    const isOwner  = req.user.role === 'user'   && order.user._id.toString()   === req.user.id;
    const isSeller = req.user.role === 'seller' && order.seller._id.toString() === req.user.id;
    if (!isOwner && !isSeller)
      return next(new ErrorResponse('Access denied', 403));

    res.json({ success: true, data: order });
  } catch (err) { next(err); }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(new ErrorResponse('Order not found', 404));
    if (order.user.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    // can't cancel once it's already delivered or cancelled
    if (['delivered', 'cancelled'].includes(order.orderStatus))
      return next(new ErrorResponse(`Cannot cancel a ${order.orderStatus} order`, 400));

    order.orderStatus  = 'cancelled';
    order.cancelReason = req.body.reason || 'Cancelled by customer';
    await order.save();

    res.json({ success: true, data: order, message: 'Order cancelled' });
  } catch (err) { next(err); }
};

exports.getSellerOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const filter = { seller: req.user.id };
    if (status) filter.orderStatus = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name phone email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Order.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: orders,
    });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['confirmed', 'processing', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!validStatuses.includes(status))
      return next(new ErrorResponse('Invalid status', 400));

    const order = await Order.findById(req.params.id);
    if (!order) return next(new ErrorResponse('Order not found', 404));
    if (order.seller.toString() !== req.user.id)
      return next(new ErrorResponse('Access denied', 403));

    order.orderStatus = status;
    if (status === 'delivered') order.paymentStatus = 'paid';
    if (status === 'cancelled') order.cancelReason  = req.body.reason || 'Cancelled by seller';
    await order.save();

    res.json({ success: true, data: order, message: `Order marked as ${status}` });
  } catch (err) { next(err); }
};

exports.getSellerStats = async (req, res, next) => {
  try {
    // aggregate needs ObjectId, not string
    const sellerId = new mongoose.Types.ObjectId(req.user.id);

    const [total, pending, confirmed, delivered, cancelled, revenueData] = await Promise.all([
      Order.countDocuments({ seller: req.user.id }),
      Order.countDocuments({ seller: req.user.id, orderStatus: 'pending' }),
      Order.countDocuments({ seller: req.user.id, orderStatus: 'confirmed' }),
      Order.countDocuments({ seller: req.user.id, orderStatus: 'delivered' }),
      Order.countDocuments({ seller: req.user.id, orderStatus: 'cancelled' }),
      Order.aggregate([
        { $match: { seller: sellerId, orderStatus: 'delivered' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totalOrders:  total,
        pending,
        confirmed,
        delivered,
        cancelled,
        totalRevenue: revenueData[0]?.total || 0,
      },
    });
  } catch (err) { next(err); }
};
