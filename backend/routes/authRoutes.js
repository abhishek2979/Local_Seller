const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { uploadShopFiles } = require('../middlewares/upload');
const {
  registerUser,
  loginUser,
  registerSeller,
  loginSeller,
  getMe,
  updateProfile,
  changePassword,
} = require('../controllers/authController');

// User routes
router.post('/user/register', registerUser);
router.post('/user/login',    loginUser);

// Seller routes (multipart for shop image + QR code)
router.post('/seller/register', uploadShopFiles, registerSeller);
router.post('/seller/login',    loginSeller);

// Protected (both roles)
router.get('/me',                protect, getMe);
router.put('/me',                protect, updateProfile);
router.put('/change-password',   protect, changePassword);

module.exports = router;
