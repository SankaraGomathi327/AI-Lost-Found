const express = require('express');
const router = express.Router();
const { createClaim, verifyClaim, getClaims, reviewClaim } = require('../controllers/claimController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createClaim);
router.get('/', getClaims);
router.post('/:id/verify', verifyClaim);
router.put('/:id/review', reviewClaim);

module.exports = router;
