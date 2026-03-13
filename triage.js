/**
 * SlopStop Triage Module
 * Contains quality detection logic for GitHub issues
 */

/**
 * Check if the issue body is too short to contain meaningful information
 * @param {string} body - The issue body text
 * @returns {boolean} True if the body is too short (< 120 characters)
 */
function isShortIssue(body) {
  if (!body || typeof body !== 'string') {
    return true;
  }

  const trimmedBody = body.trim();
  return trimmedBody.length < 120;
}

/**
 * Check if the issue is missing reproduction steps
 * @param {string} body - The issue body text
 * @returns {boolean} True if reproduction keywords are missing
 */
function isMissingReproduction(body) {
  if (!body || typeof body !== 'string') {
    return true;
  }

  const lowerBody = body.toLowerCase();

  const reproductionKeywords = [
    'steps to reproduce',
    'reproduction',
    'how to reproduce',
    'reproduce',
    'steps:'
  ];

  return !reproductionKeywords.some(keyword => lowerBody.includes(keyword));
}

/**
 * Detect generic or vague wording in the issue
 * @param {string} body - The issue body text
 * @returns {boolean} True if multiple generic phrases are found
 */
function hasGenericWording(body) {
  if (!body || typeof body !== 'string') {
    return false;
  }

  const lowerBody = body.toLowerCase();

  const genericPhrases = [
    'not working',
    'broken',
    'please fix',
    "doesn't work",
    'issue here',
    'bug here',
    'error here',
    'help me',
    'urgent'
  ];

  const matchCount = genericPhrases.filter(phrase =>
    lowerBody.includes(phrase)
  ).length;

  return matchCount >= 2;
}

/**
 * Analyze issue quality and determine if it needs more details
 * @param {string} title - The issue title
 * @param {string} body - The issue body text
 * @returns {Object} Analysis results with failed checks
 */
function analyzeIssue(title, body) {
  const checks = {
    isShort: isShortIssue(body),
    missingReproduction: isMissingReproduction(body),
    hasGeneric: hasGenericWording(body)
  };

  const failedChecks = Object.entries(checks)
    .filter(([_, failed]) => failed)
    .map(([check]) => check);

  const needsDetails = failedChecks.length >= 2;

  return {
    needsDetails,
    failedChecks,
    checkResults: checks
  };
}

/**
 * Generate the automated comment text for low-quality issues
 * @returns {string} The comment text
 */
function getTriageComment() {
  return `⚠ SlopStop Automated Triage

This issue may be missing important information required for maintainers to investigate.

Please include:
• Steps to reproduce
• Expected behavior
• Logs or screenshots

Providing these details helps maintainers resolve issues faster.

If this information is already present, feel free to ignore this message.`;
}

module.exports = {
  isShortIssue,
  isMissingReproduction,
  hasGenericWording,
  analyzeIssue,
  getTriageComment
};
