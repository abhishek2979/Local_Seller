const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected:', conn.connection.host);

    const Shop    = require('../models/Shop');
    const Product = require('../models/Product');
    await Shop.syncIndexes();
    await Product.syncIndexes();
  } catch (error) {
    console.error('DB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
