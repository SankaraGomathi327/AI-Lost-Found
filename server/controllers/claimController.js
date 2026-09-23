const Claim = require('../models/Claim');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const Conversation = require('../models/Conversation');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');
const { verifyOwnershipEvidence } = require('../services/verification/verificationService');

// @desc    Initiate / Submit Claim
// @route   POST /api/claims
exports.createClaim = async (req, res, next) => {
  try {
    const { itemId, itemType, matchId, description, hiddenAnswer, serialNumber, additionalDetails } = req.body;

    if (!itemId || !itemType || !description) {
      return res.status(400).json({ success: false, message: 'Item ID, itemType, and description evidence are required' });
    }

    let targetItem;
    let ownerId;

    if (itemType === 'FoundItem') {
      targetItem = await FoundItem.findById(itemId);
      if (!targetItem) return res.status(404).json({ success: false, message: 'Found item not found' });
      ownerId = targetItem.finderId;
    } else {
      targetItem = await LostItem.findById(itemId);
      if (!targetItem) return res.status(404).json({ success: false, message: 'Lost item not found' });
      ownerId = targetItem.ownerId;
    }

    if (ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot submit a claim on your own report' });
    }

    // Check duplicate pending or approved claims
    const existingClaim = await Claim.findOne({
      itemId,
      claimantId: req.user._id,
      status: { $in: ['pending', 'under_review', 'approved'] },
    });

    if (existingClaim) {
      return res.status(400).json({ success: false, message: 'You already have an active claim submitted for this item' });
    }

    const claim = await Claim.create({
      itemId,
      itemType,
      claimantId: req.user._id,
      ownerId,
      matchId: matchId || null,
      evidence: {
        description,
        hiddenAnswer: hiddenAnswer || '',
        serialNumber: serialNumber || '',
        additionalDetails: additionalDetails || '',
      },
      status: 'pending',
    });

    // Notify item finder/owner
    await Notification.create({
      userId: ownerId,
      type: 'CLAIM_SUBMITTED',
      title: 'New Ownership Claim Received',
      message: `Someone submitted an ownership claim for "${targetItem.title}". Please review the verification evidence.`,
      relatedId: claim._id,
      relatedModel: 'Claim',
    });

    // Auto-verify if hidden answer was submitted
    if (hiddenAnswer) {
      const verRes = await verifyOwnershipEvidence({
        claimId: claim._id,
        claimantId: req.user._id,
        hiddenAnswer,
        serialNumber,
      });

      if (verRes.verified) {
        // Unlock conversation automatically
        await Conversation.create({
          itemId,
          itemType,
          claimId: claim._id,
          participants: [req.user._id, ownerId],
        });
      }
    }

    const updatedClaim = await Claim.findById(claim._id)
      .populate('claimantId', 'name email phone')
      .populate('ownerId', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully',
      data: updatedClaim,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit Verification Attempt on Claim
// @route   POST /api/claims/:id/verify
exports.verifyClaim = async (req, res, next) => {
  try {
    const { hiddenAnswer, serialNumber } = req.body;

    const verRes = await verifyOwnershipEvidence({
      claimId: req.params.id,
      claimantId: req.user._id,
      hiddenAnswer,
      serialNumber,
    });

    const updatedClaim = await Claim.findById(req.params.id);

    if (verRes.verified) {
      // Create conversation
      await Conversation.findOneAndUpdate(
        { claimId: updatedClaim._id },
        {
          itemId: updatedClaim.itemId,
          itemType: updatedClaim.itemType,
          claimId: updatedClaim._id,
          participants: [updatedClaim.claimantId, updatedClaim.ownerId],
        },
        { upsert: true, new: true }
      );
    }

    res.status(200).json({
      success: true,
      data: {
        verification: verRes,
        claim: updatedClaim,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user claims
// @route   GET /api/claims
exports.getClaims = async (req, res, next) => {
  try {
    const query = {
      $or: [{ claimantId: req.user._id }, { ownerId: req.user._id }],
    };

    if (req.query.status) query.status = req.query.status;

    const claims = await Claim.find(query)
      .populate('itemId')
      .populate('claimantId', 'name email phone')
      .populate('ownerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: claims.length, data: claims });
  } catch (err) {
    next(err);
  }
};

// @desc    Review Claim (Approve or Reject by finder or admin)
// @route   PUT /api/claims/:id/review
exports.reviewClaim = async (req, res, next) => {
  try {
    const { status, reviewerNote } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const claim = await Claim.findById(req.params.id);
    if (!claim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    const isOwner = claim.ownerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to review this claim' });
    }

    claim.status = status;
    claim.reviewerId = req.user._id;
    claim.reviewerNote = reviewerNote || '';
    claim.resolvedAt = new Date();
    await claim.save();

    // If approved, create safe conversation if not already created
    if (status === 'approved') {
      await Conversation.findOneAndUpdate(
        { claimId: claim._id },
        {
          itemId: claim.itemId,
          itemType: claim.itemType,
          claimId: claim._id,
          participants: [claim.claimantId, claim.ownerId],
        },
        { upsert: true, new: true }
      );

      // Update target item status
      if (claim.itemType === 'FoundItem') {
        await FoundItem.findByIdAndUpdate(claim.itemId, { status: 'claimed' });
      } else {
        await LostItem.findByIdAndUpdate(claim.itemId, { status: 'claimed' });
      }

      await Notification.create({
        userId: claim.claimantId,
        type: 'CLAIM_APPROVED',
        title: 'Ownership Claim Approved!',
        message: 'Your claim has been approved! Safe messaging with the finder is now unlocked.',
        relatedId: claim._id,
        relatedModel: 'Claim',
      });
    } else {
      await Notification.create({
        userId: claim.claimantId,
        type: 'CLAIM_REJECTED',
        title: 'Ownership Claim Updated',
        message: `Your ownership claim was reviewed and marked as ${status}.`,
        relatedId: claim._id,
        relatedModel: 'Claim',
      });
    }

    await AuditLog.create({
      actorId: req.user._id,
      action: status === 'approved' ? 'APPROVE_CLAIM' : 'REJECT_CLAIM',
      entityType: 'Claim',
      entityId: claim._id,
    });

    res.status(200).json({ success: true, message: `Claim ${status} successfully`, data: claim });
  } catch (err) {
    next(err);
  }
};
