const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const {
  placeOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getSellerOrders,
  updateOrderStatus,
  getSellerStats,
} = require('../controllers/orderController');

// User routes
router.post('/',              protect, authorize('user'),   placeOrder);
router.get('/my',             protect, authorize('user'),   getMyOrders);
router.patch('/:id/cancel',   protect, authorize('user'),   cancelOrder);

// Seller routes
router.get('/seller/all',     protect, authorize('seller'), getSellerOrders);
router.get('/seller/stats',   protect, authorize('seller'), getSellerStats);
router.patch('/:id/status',   protect, authorize('seller'), updateOrderStatus);

// Shared (both user and seller can view their own orders)
router.get('/:id',            protect, getOrder);

module.exports = router;
