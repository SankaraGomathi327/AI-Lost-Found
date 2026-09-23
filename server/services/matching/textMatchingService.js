/**
 * Common synonyms dictionary for lost and found items
 */
const SYNONYMS = {
  phone: ['smartphone', 'mobile', 'cellphone', 'handset', 'device', 'galaxy', 'iphone'],
  smartphone: ['phone', 'mobile', 'cellphone', 'handset', 'device', 'galaxy', 'iphone'],
  laptop: ['notebook', 'macbook', 'computer', 'pc', 'thinkpad'],
  bag: ['backpack', 'rucksack', 'purse', 'handbag', 'tote', 'satchel', 'briefcase'],
  backpack: ['bag', 'rucksack', 'satchel', 'tote'],
  wallet: ['billfold', 'purse', 'pouch', 'cardholder'],
  id: ['aadhaar', 'license', 'passport', 'card', 'document', 'identification'],
  keys: ['keychain', 'keyring', 'fob'],
  cracked: ['damaged', 'broken', 'scratched', 'smashed', 'shattered'],
  damaged: ['cracked', 'broken', 'scratched', 'smashed', 'shattered'],
  screen: ['display', 'glass', 'front'],
  display: ['screen', 'glass'],
  case: ['cover', 'pouch', 'protector', 'shell', 'sleeve'],
  cover: ['case', 'pouch', 'protector', 'shell', 'sleeve'],
  watch: ['smartwatch', 'chronograph', 'timepiece'],
};

/**
 * Tokenize and normalize text string
 */
const tokenizeText = (text) => {
  if (!text || typeof text !== 'string') return [];
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

  const expanded = new Set();
  words.forEach((word) => {
    expanded.add(word);
    if (SYNONYMS[word]) {
      SYNONYMS[word].forEach((syn) => expanded.add(syn));
    }
  });

  return Array.from(expanded);
};

/**
 * Calculate Jaccard / Token Overlap Similarity between two texts
 */
const calculateTokenSimilarity = (textA, textB) => {
  const tokensA = tokenizeText(textA);
  const tokensB = tokenizeText(textB);

  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  const setA = new Set(tokensA);
  const setB = new Set(tokensB);

  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection++;
  });

  const union = new Set([...tokensA, ...tokensB]).size;
  return union === 0 ? 0 : intersection / union;
};

/**
 * Calculate multi-field text score
 */
const calculateTextScore = (lostItem, foundItem) => {
  const titleSim = calculateTokenSimilarity(lostItem.title, foundItem.title);
  const descSim = calculateTokenSimilarity(lostItem.description, foundItem.description);

  const lostCombined = `${lostItem.title} ${lostItem.description} ${lostItem.identifyingFeatures || ''}`;
  const foundCombined = `${foundItem.title} ${foundItem.description} ${foundItem.identifyingFeatures || ''}`;
  const combinedSim = calculateTokenSimilarity(lostCombined, foundCombined);

  // Weighted combination of title, description, and combined features
  const score = titleSim * 0.4 + descSim * 0.3 + combinedSim * 0.3;
  return Number(Math.min(1, Math.max(0, score)).toFixed(3));
};

module.exports = {
  tokenizeText,
  calculateTokenSimilarity,
  calculateTextScore,
};
