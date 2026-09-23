const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const Claim = require('../models/Claim');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');

// @desc    Get Admin Dashboard Platform Statistics & Aggregated Analytics
// @route   GET /api/admin/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalLostItems,
      totalFoundItems,
      activeLostItems,
      activeFoundItems,
      totalMatches,
      highConfidenceMatches,
      totalClaims,
      approvedClaims,
      pendingClaims,
      recoveredLost,
      recoveredFound,
      pendingReports,
      avgMatchConfidenceRes,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: 'active' }),
      User.countDocuments({ status: 'suspended' }),
      LostItem.countDocuments(),
      FoundItem.countDocuments(),
      LostItem.countDocuments({ status: 'active' }),
      FoundItem.countDocuments({ status: 'active' }),
      Match.countDocuments(),
      Match.countDocuments({ confidenceLevel: { $in: ['Very High Match', 'High Match'] } }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'approved' }),
      Claim.countDocuments({ status: 'pending' }),
      LostItem.countDocuments({ status: 'recovered' }),
      FoundItem.countDocuments({ status: 'recovered' }),
      Report.countDocuments({ status: 'pending' }),
      Match.aggregate([
        {
          $group: {
            _id: null,
            avgScore: { $avg: '$finalScore' },
          },
        },
      ]),
    ]);

    const totalRecovered = recoveredLost + recoveredFound;
    const matchingSuccessRate = totalMatches > 0 ? Number(((totalRecovered / totalMatches) * 100).toFixed(1)) : 0;
    const avgConfidenceScore =
      avgMatchConfidenceRes.length > 0 ? Number((avgMatchConfidenceRes[0].avgScore * 100).toFixed(1)) : 0;

    // Confidence distribution breakdown aggregation
    const confidenceDistribution = await Match.aggregate([
      {
        $group: {
          _id: '$confidenceLevel',
          count: { $sum: 1 },
        },
      },
    ]);

    // Categories breakdown aggregation
    const categoryBreakdown = await LostItem.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        users: { total: totalUsers, active: activeUsers, suspended: suspendedUsers },
        items: {
          lostTotal: totalLostItems,
          foundTotal: totalFoundItems,
          lostActive: activeLostItems,
          foundActive: activeFoundItems,
          totalRecovered,
        },
        matches: {
          total: totalMatches,
          highConfidence: highConfidenceMatches,
          avgConfidenceScore,
          matchingSuccessRate,
          confidenceDistribution,
        },
        claims: { total: totalClaims, approved: approvedClaims, pending: pendingClaims },
        reports: { pending: pendingReports },
        categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all users for admin management
// @route   GET /api/admin/users
exports.getAdminUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.search) {
      query.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { email: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);

    res.status(200).json({
      success: true,
      data: { users, pagination: { total, page, limit, pages: Math.ceil(total / limit) } },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Suspend or Activate User Account
// @route   PUT /api/admin/users/:id/status
exports.updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be active or suspended' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.status = status;
    await user.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: status === 'suspended' ? 'SUSPEND_USER' : 'ACTIVATE_USER',
      entityType: 'User',
      entityId: user._id,
    });

    res.status(200).json({ success: true, message: `User status changed to ${status}`, data: user });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all reports for admin review
// @route   GET /api/admin/reports
exports.getAdminReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporterId', 'name email')
      .populate('reportedUserId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (err) {
    next(err);
  }
};

// @desc    Resolve or reject platform report
// @route   PUT /api/admin/reports/:id/resolve
exports.resolveReport = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found' });

    report.status = status || 'resolved';
    report.adminNote = adminNote || '';
    report.resolvedAt = new Date();
    await report.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'RESOLVE_REPORT',
      entityType: 'Report',
      entityId: report._id,
    });

    res.status(200).json({ success: true, message: 'Report updated', data: report });
  } catch (err) {
    next(err);
  }
};
