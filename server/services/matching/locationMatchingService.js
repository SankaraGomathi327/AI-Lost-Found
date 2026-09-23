/**
 * Haversine formula to calculate geographic distance in kilometers between two lat/lng pairs
 */
const calculateHaversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Calculate location similarity score (0.0 to 1.0)
 */
const calculateLocationScore = (lostLat, lostLng, foundLat, foundLng, maxDistanceKm = 50) => {
  if (
    typeof lostLat !== 'number' ||
    typeof lostLng !== 'number' ||
    typeof foundLat !== 'number' ||
    typeof foundLng !== 'number'
  ) {
    return { score: 0.5, distanceKm: null };
  }

  const distanceKm = calculateHaversineDistanceKm(lostLat, lostLng, foundLat, foundLng);

  if (distanceKm > maxDistanceKm) {
    return { score: 0, distanceKm };
  }

  // Smooth linear-exponential decay
  const score = Math.max(0, Math.min(1, 1 - Math.pow(distanceKm / maxDistanceKm, 0.75)));
  return { score: Number(score.toFixed(3)), distanceKm: Number(distanceKm.toFixed(2)) };
};

module.exports = {
  calculateHaversineDistanceKm,
  calculateLocationScore,
};
