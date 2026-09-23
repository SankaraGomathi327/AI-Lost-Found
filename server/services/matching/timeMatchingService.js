/**
 * Calculate temporal proximity score (0.0 to 1.0)
 */
const calculateTimeScore = (dateLost, dateFound, maxWindowHours = 720) => {
  if (!dateLost || !dateFound) {
    return { score: 0.5, hoursDelta: null };
  }

  const dLost = new Date(dateLost).getTime();
  const dFound = new Date(dateFound).getTime();

  if (isNaN(dLost) || isNaN(dFound)) {
    return { score: 0.5, hoursDelta: null };
  }

  const hoursDelta = Math.abs(dFound - dLost) / (1000 * 60 * 60);

  if (hoursDelta > maxWindowHours) {
    return { score: 0, hoursDelta: Number(hoursDelta.toFixed(1)) };
  }

  // Decay score based on hours difference
  const score = Math.max(0, Math.min(1, 1 - Math.pow(hoursDelta / maxWindowHours, 0.5)));
  return { score: Number(score.toFixed(3)), hoursDelta: Number(hoursDelta.toFixed(1)) };
};

module.exports = {
  calculateTimeScore,
};
