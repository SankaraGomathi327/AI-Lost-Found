const express = require('express');
const router = express.Router();
const {
  createFoundItem,
  getFoundItems,
  getFoundItemById,
  updateFoundItem,
  deleteFoundItem,
  markRecovered,
} = require('../controllers/foundItemController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../services/upload/uploadService');

router.route('/').get(getFoundItems).post(protect, upload.array('images', 5), createFoundItem);
router
  .route('/:id')
  .get(getFoundItemById)
  .put(protect, updateFoundItem)
  .delete(protect, deleteFoundItem);
router.put('/:id/recovered', protect, markRecovered);

module.exports = router;
