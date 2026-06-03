const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middlewares/auth');
const {
  addReview,
  getShopReviews,
  getMyReview,
  deleteReview,
} = require('../controllers/reviewController');

router.post('/',                 protect, authorize('user'), addReview);
router.get('/shop/:shopId',      getShopReviews);
router.get('/my/:shopId',        protect, authorize('user'), getMyReview);
router.delete('/:id',            protect, authorize('user'), deleteReview);

module.exports = router;
