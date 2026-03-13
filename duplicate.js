/**
 * Duplicate Issue Detection Module
 */

function calculateSimilarity(a, b) {
  if (!a || !b) return 0;
  const aWords = a.toLowerCase().split(/\s+/);
  const bWords = b.toLowerCase().split(/\s+/);

  const overlap = aWords.filter(word => bWords.includes(word));

  return overlap.length / Math.max(aWords.length, bWords.length);
}

module.exports = {
  calculateSimilarity
};
