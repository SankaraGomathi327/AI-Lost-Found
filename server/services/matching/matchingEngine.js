const LostItem = require('../../models/LostItem');
const FoundItem = require('../../models/FoundItem');
const Match = require('../../models/Match');
const Notification = require('../../models/Notification');

const { calculateImageScore } = require('./imageMatchingService');
const { calculateTextScore } = require('./textMatchingService');
const { calculateLocationScore } = require('./locationMatchingService');
const { calculateTimeScore } = require('./timeMatchingService');
const { calculateAttributeScore } = require('./attributeMatchingService');
const { getConfidenceLevel, generateMatchingFactors } = require('./confidenceService');

// Configurable weights from environment or defaults
const getWeights = () => ({
  image: parseFloat(process.env.MATCH_IMAGE_WEIGHT || '0.35'),
  text: parseFloat(process.env.MATCH_TEXT_WEIGHT || '0.25'),
  location: parseFloat(process.env.MATCH_LOCATION_WEIGHT || '0.20'),
  time: parseFloat(process.env.MATCH_TIME_WEIGHT || '0.10'),
  attribute: parseFloat(process.env.MATCH_ATTRIBUTE_WEIGHT || '0.10'),
});

const maxDistanceKm = parseFloat(process.env.MATCH_LOCATION_MAX_DISTANCE_KM || '50');
const maxTimeWindowHours = parseFloat(process.env.MATCH_TIME_WINDOW_HOURS || '720');

/**
 * Compare single LostItem and FoundItem pair and calculate complete multi-signal match result
 */
const evaluateMatchPair = async (lostItem, foundItem) => {
  const weights = getWeights();

  // 1. Image similarity
  const imageRes = await calculateImageScore(lostItem.images, foundItem.images, lostItem, foundItem);
  const imageScore = imageRes.score;

  // 2. Text similarity
  const textScore = calculateTextScore(lostItem, foundItem);

  // 3. Location proximity
  const locRes = calculateLocationScore(
    lostItem.latitude,
    lostItem.longitude,
    foundItem.latitude,
    foundItem.longitude,
    maxDistanceKm
  );
  const locationScore = locRes.score;

  // 4. Temporal proximity
  const timeRes = calculateTimeScore(lostItem.dateLost, foundItem.dateFound, maxTimeWindowHours);
  const timeScore = timeRes.score;

  // 5. Attribute matching
  const attributeScore = calculateAttributeScore(lostItem, foundItem);

  // Final weighted normalized score
  const finalScoreRaw =
    imageScore * weights.image +
    textScore * weights.text +
    locationScore * weights.location +
    timeScore * weights.time +
    attributeScore * weights.attribute;

  const finalScore = Number(Math.min(1, Math.max(0, finalScoreRaw)).toFixed(3));
  const confidenceLevel = getConfidenceLevel(finalScore);

  const matchingFactors = generateMatchingFactors({
    imageScore,
    textScore,
    locationScore,
    timeScore,
    attributeScore,
    distanceKm: locRes.distanceKm,
    hoursDelta: timeRes.hoursDelta,
    lostItem,
    foundItem,
    isAlgorithmicFallback: imageRes.isAlgorithmicFallback,
  });

  return {
    imageScore,
    textScore,
    locationScore,
    timeScore,
    attributeScore,
    finalScore,
    confidenceLevel,
    matchingFactors,
    isAlgorithmicFallback: imageRes.isAlgorithmicFallback,
  };
};

/**
 * Run candidate filtering & matching engine for a newly created or updated LostItem
 */
const runMatchingForLostItem = async (lostItemId) => {
  const lostItem = await LostItem.findById(lostItemId);
  if (!lostItem || lostItem.status !== 'active') return [];

  // Candidate filtering: Active found items in same category or matching text
  const candidates = await FoundItem.find({
    status: 'active',
    finderId: { $ne: lostItem.ownerId }, // Do not match user with their own found post
    $or: [{ category: lostItem.category }, { category: 'Other' }],
  });

  const createdMatches = [];

  for (const candidate of candidates) {
    const result = await evaluateMatchPair(lostItem, candidate);

    // Store match if confidence meets threshold (>= 0.40)
    if (result.finalScore >= 0.4) {
      const matchDoc = await Match.findOneAndUpdate(
        { lostItemId: lostItem._id, foundItemId: candidate._id },
        {
          lostItemId: lostItem._id,
          foundItemId: candidate._id,
          lostUserId: lostItem.ownerId,
          foundUserId: candidate.finderId,
          ...result,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      createdMatches.push(matchDoc);

      // Create notification for lost item owner if high confidence
      if (['Very High Match', 'High Match'].includes(result.confidenceLevel)) {
        await Notification.create({
          userId: lostItem.ownerId,
          type: 'HIGH_CONFIDENCE_MATCH',
          title: `High Confidence Potential Match Detected (${Math.round(result.finalScore * 100)}%)`,
          message: `We found a potential match for your lost item "${lostItem.title}"!`,
          relatedId: matchDoc._id,
          relatedModel: 'Match',
        });
      }
    }
  }

  return createdMatches;
};

/**
 * Run candidate filtering & matching engine for a newly created or updated FoundItem
 */
const runMatchingForFoundItem = async (foundItemId) => {
  const foundItem = await FoundItem.findById(foundItemId);
  if (!foundItem || foundItem.status !== 'active') return [];

  // Candidate filtering: Active lost items
  const candidates = await LostItem.find({
    status: 'active',
    ownerId: { $ne: foundItem.finderId },
    $or: [{ category: foundItem.category }, { category: 'Other' }],
  });

  const createdMatches = [];

  for (const candidate of candidates) {
    const result = await evaluateMatchPair(candidate, foundItem);

    if (result.finalScore >= 0.4) {
      const matchDoc = await Match.findOneAndUpdate(
        { lostItemId: candidate._id, foundItemId: foundItem._id },
        {
          lostItemId: candidate._id,
          foundItemId: foundItem._id,
          lostUserId: candidate.ownerId,
          foundUserId: foundItem.finderId,
          ...result,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      createdMatches.push(matchDoc);

      if (['Very High Match', 'High Match'].includes(result.confidenceLevel)) {
        await Notification.create({
          userId: candidate.ownerId,
          type: 'HIGH_CONFIDENCE_MATCH',
          title: `High Confidence Potential Match (${Math.round(result.finalScore * 100)}%)`,
          message: `A found item matching "${candidate.title}" was reported!`,
          relatedId: matchDoc._id,
          relatedModel: 'Match',
        });
      }
    }
  }

  return createdMatches;
};

module.exports = {
  evaluateMatchPair,
  runMatchingForLostItem,
  runMatchingForFoundItem,
};
