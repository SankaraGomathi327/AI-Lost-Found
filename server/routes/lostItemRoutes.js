const express = require('express');
const router = express.Router();
const {
  createLostItem,
  getLostItems,
  getLostItemById,
  updateLostItem,
  deleteLostItem,
  markRecovered,
} = require('../controllers/lostItemController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../services/upload/uploadService');

router.route('/').get(getLostItems).post(protect, upload.array('images', 5), createLostItem);
router
  .route('/:id')
  .get(getLostItemById)
  .put(protect, updateLostItem)
  .delete(protect, deleteLostItem);
router.put('/:id/recovered', protect, markRecovered);

module.exports = router;
