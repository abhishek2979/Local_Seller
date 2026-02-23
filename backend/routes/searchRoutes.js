const express = require('express');
const router = express.Router();
const { searchProducts, searchShops, globalSearch } = require('../controllers/searchController');

router.get('/',          globalSearch);
router.get('/products',  searchProducts);
router.get('/shops',     searchShops);

module.exports = router;
