const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const { uploadProductImage } = require('../middlewares/upload');
const {
  addProduct,
  getMyProducts,
  getProductsByShop,
  getProduct,
  updateProduct,
  deleteProduct,
  toggleAvailability,
} = require('../controllers/productController');

// Seller routes
router.post('/',              protect, authorize('seller'), uploadProductImage, addProduct);
router.get('/my',             protect, authorize('seller'), getMyProducts);
router.put('/:id',            protect, authorize('seller'), uploadProductImage, updateProduct);
router.delete('/:id',         protect, authorize('seller'), deleteProduct);
router.patch('/:id/toggle',   protect, authorize('seller'), toggleAvailability);

// Public routes
router.get('/shop/:shopId',   getProductsByShop);
router.get('/:id',            getProduct);

module.exports = router;
