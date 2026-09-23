/**
 * Map final normalized score (0 to 1) to Confidence Level
 */
const getConfidenceLevel = (finalScore) => {
  if (finalScore >= 0.9) return 'Very High Match';
  if (finalScore >= 0.75) return 'High Match';
  if (finalScore >= 0.6) return 'Possible Match';
  return 'Weak Match';
};

/**
 * Generate human-readable matching factors ("Why this match?") based on actual signal scores
 */
const generateMatchingFactors = ({
  imageScore,
  textScore,
  locationScore,
  timeScore,
  attributeScore,
  distanceKm,
  hoursDelta,
  lostItem,
  foundItem,
  isAlgorithmicFallback,
}) => {
  const factors = [];

  // Image factor
  if (imageScore >= 0.75) {
    factors.push(
      isAlgorithmicFallback
        ? 'High visual & visual attribute similarity'
        : 'High AI visual image similarity match'
    );
  } else if (imageScore >= 0.5) {
    factors.push('Moderate visual feature alignment');
  }

  // Category factor
  if (
    lostItem.category &&
    foundItem.category &&
    lostItem.category.toLowerCase() === foundItem.category.toLowerCase()
  ) {
    factors.push(`Exact category match (${lostItem.category})`);
  }

  // Text / Description factor
  if (textScore >= 0.7) {
    factors.push('Strong matching keywords in item description');
  } else if (textScore >= 0.4) {
    factors.push('Partial text description overlap');
  }

  // Location factor
  if (distanceKm !== null && distanceKm !== undefined) {
    if (distanceKm <= 2) {
      factors.push(`Nearby location (${distanceKm} km apart)`);
    } else if (distanceKm <= 10) {
      factors.push(`Same city region (${distanceKm} km radius)`);
    }
  } else if (locationScore >= 0.6) {
    factors.push('Proximity location match');
  }

  // Time factor
  if (hoursDelta !== null && hoursDelta !== undefined) {
    if (hoursDelta <= 6) {
      factors.push(`Time proximity (${hoursDelta} hours apart)`);
    } else if (hoursDelta <= 48) {
      factors.push(`Reported within 2 days of occurrence`);
    }
  } else if (timeScore >= 0.6) {
    factors.push('Temporal time window alignment');
  }

  // Color & Brand factors
  if (
    lostItem.color &&
    foundItem.color &&
    lostItem.color.toLowerCase() === foundItem.color.toLowerCase()
  ) {
    factors.push(`Matching color (${lostItem.color})`);
  }

  if (
    lostItem.brand &&
    foundItem.brand &&
    lostItem.brand.toLowerCase() === foundItem.brand.toLowerCase()
  ) {
    factors.push(`Matching brand (${lostItem.brand})`);
  }

  return factors;
};

module.exports = {
  getConfidenceLevel,
  generateMatchingFactors,
};
