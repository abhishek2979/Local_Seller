const User    = require('../models/User');
const Seller  = require('../models/Seller');
const Shop    = require('../models/Shop');
const jwt     = require('jsonwebtoken');
const ErrorResponse = require('../utils/errorResponse');

const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '30d' });


exports.registerUser = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const user  = await User.create({ name, email, password, phone });
    const token = generateToken(user._id, 'user');
    res.status(201).json({
      success: true, token,
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, address: user.address },
    });
  } catch (err) { next(err); }
};

exports.loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(new ErrorResponse('Email and password are required', 400));
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return next(new ErrorResponse('Invalid email or password', 401));
    const token = generateToken(user._id, 'user');
    res.json({
      success: true, token,
      user: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, address: user.address },
    });
  } catch (err) { next(err); }
};


exports.registerSeller = async (req, res, next) => {
  try {
    const { name, email, password, phone, shopName, description, category, address, city, pincode, latitude, longitude, cashOnDelivery } = req.body;
    if (!latitude || !longitude) return next(new ErrorResponse('Shop location is required', 400));

    const seller = await Seller.create({ name, email, password, phone });

    let shopImage = '', qrCode = '';
    if (req.files) {
      if (req.files.shopImage) shopImage = `/uploads/${req.files.shopImage[0].filename}`;
      if (req.files.qrCode)   qrCode    = `/uploads/${req.files.qrCode[0].filename}`;
    }

    const shop = await Shop.create({
      seller: seller._id,
      shopName, description, category, shopImage,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
        address, city, pincode,
      },
      paymentMethods: {
        cashOnDelivery: cashOnDelivery === 'true' || cashOnDelivery === true,
        qrCode,
      },
    });

    seller.shop = shop._id;
    await seller.save({ validateBeforeSave: false });

    const token = generateToken(seller._id, 'seller');
    res.status(201).json({
      success: true, token,
      seller: { _id: seller._id, name: seller.name, email: seller.email, phone: seller.phone, role: seller.role, address: seller.address, shop },
    });
  } catch (err) { next(err); }
};

exports.loginSeller = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return next(new ErrorResponse('Email and password required', 400));
    const seller = await Seller.findOne({ email }).select('+password').populate('shop');
    if (!seller || !(await seller.matchPassword(password)))
      return next(new ErrorResponse('Invalid email or password', 401));
    const token = generateToken(seller._id, 'seller');
    res.json({
      success: true, token,
      seller: { _id: seller._id, name: seller.name, email: seller.email, phone: seller.phone, role: seller.role, address: seller.address, shop: seller.shop },
    });
  } catch (err) { next(err); }
};


exports.getMe = async (req, res, next) => {
  try {
    let data;
    if (req.user.role === 'seller') {
      data = await Seller.findById(req.user.id).populate('shop');
    } else {
      data = await User.findById(req.user.id);
    }
    res.json({ success: true, data });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, street, city, pincode } = req.body;

    const updateData = {};
    if (name)    updateData.name  = name;
    if (phone)   updateData.phone = phone;

    // Address fields
    if (street  !== undefined) updateData['address.street']  = street;
    if (city    !== undefined) updateData['address.city']    = city;
    if (pincode !== undefined) updateData['address.pincode'] = pincode;

    let updated;
    if (req.user.role === 'seller') {
      updated = await Seller.findByIdAndUpdate(req.user.id, updateData, { new: true, runValidators: true }).populate('shop');
    } else {
      updated = await User.findByIdAndUpdate(req.user.id, updateData, { new: true, runValidators: true });
    }

    res.json({ success: true, data: updated, message: 'Profile updated successfully' });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return next(new ErrorResponse('Both current and new password are required', 400));
    if (newPassword.length < 6)
      return next(new ErrorResponse('New password must be at least 6 characters', 400));

    let account;
    if (req.user.role === 'seller') {
      account = await Seller.findById(req.user.id).select('+password');
    } else {
      account = await User.findById(req.user.id).select('+password');
    }

    if (!(await account.matchPassword(currentPassword)))
      return next(new ErrorResponse('Current password is incorrect', 401));

    account.password = newPassword;
    await account.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) { next(err); }
};
