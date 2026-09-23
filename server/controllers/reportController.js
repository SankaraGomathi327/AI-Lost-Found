const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');

// @desc    Submit report regarding suspicious listing or user
// @route   POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { reportedUserId, itemId, itemType, claimId, reason, description } = req.body;

    if (!reason || !description) {
      return res.status(400).json({ success: false, message: 'Reason and description are required' });
    }

    const report = await Report.create({
      reporterId: req.user._id,
      reportedUserId: reportedUserId || null,
      itemId: itemId || null,
      itemType: itemType || null,
      claimId: claimId || null,
      reason,
      description,
      status: 'pending',
    });

    await AuditLog.create({
      actorId: req.user._id,
      action: 'SUBMIT_REPORT',
      entityType: 'Report',
      entityId: report._id,
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully for admin review.',
      data: report,
    });
  } catch (err) {
    next(err);
  }
};
