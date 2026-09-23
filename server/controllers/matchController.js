const Match = require('../models/Match');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');

// @desc    Get user matches (as lost item owner or found item finder)
// @route   GET /api/matches
exports.getMatchesForUser = async (req, res, next) => {
  try {
    const { lostItemId, foundItemId, confidenceLevel } = req.query;
    const query = {
      $or: [{ lostUserId: req.user._id }, { foundUserId: req.user._id }],
    };

    if (lostItemId) query.lostItemId = lostItemId;
    if (foundItemId) query.foundItemId = foundItemId;
    if (confidenceLevel) query.confidenceLevel = confidenceLevel;

    const matches = await Match.find(query)
      .populate('lostItemId')
      .populate('foundItemId')
      .populate('lostUserId', 'name email phone')
      .populate('foundUserId', 'name email phone')
      .sort({ finalScore: -1 });

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single match details
// @route   GET /api/matches/:id
exports.getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('lostItemId')
      .populate('foundItemId')
      .populate('lostUserId', 'name email phone')
      .populate('foundUserId', 'name email phone');

    if (!match) {
      return res.status(404).json({ success: false, message: 'Match record not found' });
    }

    // Verify authorized user (must be lost owner, finder, or admin)
    const isParticipant =
      match.lostUserId._id.toString() === req.user._id.toString() ||
      match.foundUserId._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isParticipant) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this match' });
    }

    res.status(200).json({ success: true, data: match });
  } catch (err) {
    next(err);
  }
};

// @desc    Update match status (e.g. user expresses interest or rejects match)
// @route   PUT /api/matches/:id/status
exports.updateMatchStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ['viewed', 'interested', 'verification_pending', 'verified', 'rejected'];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid match status' });
    }

    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match record not found' });
    }

    match.status = status;
    await match.save();

    res.status(200).json({ success: true, message: `Match status updated to ${status}`, data: match });
  } catch (err) {
    next(err);
  }
};
