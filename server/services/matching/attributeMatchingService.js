/**
 * Calculate attribute similarity score (0.0 to 1.0)
 */
const calculateAttributeScore = (lostItem, foundItem) => {
  let points = 0;
  let totalPossible = 0;

  // Category match (Critical: 40% of attribute score)
  totalPossible += 40;
  if (lostItem.category && foundItem.category) {
    if (lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
      points += 40;
    }
  }

  // Color match (20%)
  if (lostItem.color || foundItem.color) {
    totalPossible += 20;
    if (
      lostItem.color &&
      foundItem.color &&
      (lostItem.color.toLowerCase().includes(foundItem.color.toLowerCase()) ||
        foundItem.color.toLowerCase().includes(lostItem.color.toLowerCase()))
    ) {
      points += 20;
    }
  }

  // Brand match (20%)
  if (lostItem.brand || foundItem.brand) {
    totalPossible += 20;
    if (
      lostItem.brand &&
      foundItem.brand &&
      (lostItem.brand.toLowerCase().includes(foundItem.brand.toLowerCase()) ||
        foundItem.brand.toLowerCase().includes(lostItem.brand.toLowerCase()))
    ) {
      points += 20;
    }
  }

  // Model match (10%)
  if (lostItem.model || foundItem.model) {
    totalPossible += 10;
    if (
      lostItem.model &&
      foundItem.model &&
      (lostItem.model.toLowerCase().includes(foundItem.model.toLowerCase()) ||
        foundItem.model.toLowerCase().includes(lostItem.model.toLowerCase()))
    ) {
      points += 10;
    }
  }

  // Condition match (10%)
  if (lostItem.condition || foundItem.condition) {
    totalPossible += 10;
    if (lostItem.condition && foundItem.condition && lostItem.condition === foundItem.condition) {
      points += 10;
    }
  }

  if (totalPossible === 0) return 0.5;

  const score = points / totalPossible;
  return Number(Math.min(1, Math.max(0, score)).toFixed(3));
};

module.exports = {
  calculateAttributeScore,
};
