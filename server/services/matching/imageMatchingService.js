const axios = require('axios');
const { calculateTokenSimilarity } = require('./textMatchingService');

/**
 * Calculate image similarity score between Lost Item and Found Item images
 */
const calculateImageScore = async (lostImages = [], foundImages = [], lostItem = {}, foundItem = {}) => {
  const apiKey = process.env.AI_API_KEY;
  const apiUrl = process.env.AI_API_URL;

  // Case 1: External AI Vision Service available
  if (apiKey && apiUrl && lostImages.length > 0 && foundImages.length > 0) {
    try {
      const response = await axios.post(
        apiUrl,
        {
          lostImages: lostImages.map((img) => img.url),
          foundImages: foundImages.map((img) => img.url),
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 5000,
        }
      );

      if (response.data && typeof response.data.similarityScore === 'number') {
        return {
          score: Number(Math.min(1, Math.max(0, response.data.similarityScore)).toFixed(3)),
          isAlgorithmicFallback: false,
        };
      }
    } catch (err) {
      console.warn('[External AI Vision Service Call Failed - Using Fallback Engine]:', err.message);
    }
  }

  // Case 2: Deterministic Algorithmic Fallback Engine
  if (!lostImages || lostImages.length === 0 || !foundImages || foundImages.length === 0) {
    // If no images exist on one or both items, infer image proxy from color + category + title tokens
    const textProxySim = calculateTokenSimilarity(
      `${lostItem.color || ''} ${lostItem.category || ''} ${lostItem.title || ''}`,
      `${foundItem.color || ''} ${foundItem.category || ''} ${foundItem.title || ''}`
    );
    return {
      score: Number(Math.min(0.85, Math.max(0.2, textProxySim * 0.9)).toFixed(3)),
      isAlgorithmicFallback: true,
    };
  }

  // Compare available image metadata & filename/url token overlap for fallback
  let imageMetaScore = 0.5;
  const lostImgNames = lostImages.map((i) => i.filename || i.url).join(' ');
  const foundImgNames = foundImages.map((i) => i.filename || i.url).join(' ');

  const tokenSim = calculateTokenSimilarity(lostImgNames, foundImgNames);
  if (tokenSim > 0) {
    imageMetaScore = 0.5 + tokenSim * 0.45;
  } else {
    // Basic image presence & color/category heuristic score
    const colorMatch =
      lostItem.color && foundItem.color && lostItem.color.toLowerCase() === foundItem.color.toLowerCase();
    const catMatch =
      lostItem.category && foundItem.category && lostItem.category.toLowerCase() === foundItem.category.toLowerCase();

    imageMetaScore = 0.5 + (colorMatch ? 0.25 : 0) + (catMatch ? 0.15 : 0);
  }

  return {
    score: Number(Math.min(0.95, Math.max(0.1, imageMetaScore)).toFixed(3)),
    isAlgorithmicFallback: true,
  };
};

module.exports = {
  calculateImageScore,
};
