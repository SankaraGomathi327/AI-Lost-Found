const Claim = require('../../models/Claim');
const FoundItem = require('../../models/FoundItem');

const MAX_ATTEMPTS = parseInt(process.env.MAX_VERIFICATION_ATTEMPTS || '5', 10);

/**
 * Verify ownership evidence submitted by claimant
 */
const verifyOwnershipEvidence = async ({ claimId, claimantId, hiddenAnswer, serialNumber }) => {
  const claim = await Claim.findById(claimId);
  if (!claim) {
    throw new Error('Claim record not found');
  }

  if (claim.claimantId.toString() !== claimantId.toString()) {
    throw new Error('Unauthorized claim access');
  }

  if (claim.verificationAttemptsCount >= MAX_ATTEMPTS) {
    claim.status = 'rejected';
    claim.reviewerNote = 'Maximum verification attempts exceeded. Claim auto-rejected.';
    await claim.save();
    return { verified: false, attemptsLeft: 0, status: 'rejected', message: 'Maximum verification attempts exceeded.' };
  }

  // Increment attempts counter
  claim.verificationAttemptsCount += 1;

  // Retrieve found item with select password/hidden detail
  const foundItem = await FoundItem.findById(claim.itemId).select('+sensitiveDetails.answer');
  if (!foundItem || !foundItem.sensitiveDetails || !foundItem.sensitiveDetails.answer) {
    // If no hidden answer was set by finder, claim requires finder review
    claim.status = 'under_review';
    await claim.save();
    return { verified: false, status: 'under_review', message: 'Evidence submitted for manual finder review.' };
  }

  const expectedAnswer = foundItem.sensitiveDetails.answer.toLowerCase().trim();
  const providedAnswer = (hiddenAnswer || '').toLowerCase().trim();

  const isMatch = providedAnswer.length > 0 && (providedAnswer.includes(expectedAnswer) || expectedAnswer.includes(providedAnswer));

  if (isMatch) {
    claim.status = 'approved';
    claim.resolvedAt = new Date();
    await claim.save();
    return { verified: true, status: 'approved', message: 'Ownership verified successfully!' };
  } else {
    const attemptsLeft = Math.max(0, MAX_ATTEMPTS - claim.verificationAttemptsCount);
    await claim.save();
    return {
      verified: false,
      attemptsLeft,
      status: claim.status,
      message: `Incorrect verification details provided. ${attemptsLeft} attempts remaining.`,
    };
  }
};

module.exports = {
  verifyOwnershipEvidence,
};
