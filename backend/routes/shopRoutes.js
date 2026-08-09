const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const { uploadShopFiles } = require('../middlewares/upload');
const {
  getAllShops,
  getShop,
  getNearbyShops,
  updateShop,
  toggleShopStatus,
  getMyShop,
  deleteShop,
} = require('../controllers/shopController');

// Public routes
router.get('/',              getAllShops);
router.get('/nearby',        getNearbyShops);

// Protected seller routes (order matters: /my before /:id)
router.get('/my',            protect, authorize('seller'), getMyShop);
router.put('/:id',           protect, authorize('seller'), uploadShopFiles, updateShop);
router.patch('/:id/toggle',  protect, authorize('seller'), toggleShopStatus);
router.delete('/:id',       protect, authorize('seller'), deleteShop);

// Public single shop (must come after /my and /nearby)
router.get('/:id',           getShop);

module.exports = router;
