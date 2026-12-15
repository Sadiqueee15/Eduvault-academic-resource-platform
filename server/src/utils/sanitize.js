/**
 * Recursively strips MongoDB operator keys ($...) and dotted keys from objects
 * to protect against NoSQL injection attacks.
 */
const sanitizeObject = (input) => {
  if (Array.isArray(input)) {
    return input.map(sanitizeObject);
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const clean = {};
    for (const [key, value] of Object.entries(input)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeObject(value);
    }
    return clean;
  }
  return input;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const slugify = (str) =>
  String(str)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

module.exports = { sanitizeObject, escapeRegex, slugify };
