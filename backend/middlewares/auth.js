const jwt     = require('jsonwebtoken');
const User    = require('../models/User');
const Seller  = require('../models/Seller');
const ErrorResponse = require('../utils/errorResponse');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return next(new ErrorResponse('Not authorized, please log in', 401));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    if (decoded.role === 'seller') {
      req.user.doc = await Seller.findById(decoded.id).populate('shop');
    } else {
      req.user.doc = await User.findById(decoded.id);
    }

    if (!req.user.doc) return next(new ErrorResponse('Account not found', 401));
    next();
  } catch (err) {
    return next(new ErrorResponse('Session expired, please log in again', 401));
  }
};

exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new ErrorResponse('You do not have permission to do this', 403));
  }
  next();
};
