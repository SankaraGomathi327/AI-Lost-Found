const express = require('express');
const router = express.Router();
const { getMatchesForUser, getMatchById, updateMatchStatus } = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getMatchesForUser);
router.get('/:id', getMatchById);
router.put('/:id/status', updateMatchStatus);

module.exports = router;
