const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAdminUsers,
  updateUserStatus,
  getAdminReports,
  resolveReport,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAdminUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/reports', getAdminReports);
router.put('/reports/:id/resolve', resolveReport);

module.exports = router;
