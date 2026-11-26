'use strict';

/**
 * Sanitize string inputs to prevent XSS.
 * Strips dangerous content but PRESERVES Unicode/accents — does NOT HTML-escape.
 * HTML escaping is performed in the frontend at render time.
 */
function sanitizeString(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')
    .trim();
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively sanitize strings, arrays, and plain objects while blocking
 * prototype pollution via null-prototype containers.
 */
function sanitizeValue(value, depth = 0) {
  if (depth > 10) return value;
  if (typeof value === 'string') return sanitizeString(value);
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const cleaned = Object.create(null);
    for (const [key, val] of Object.entries(value)) {
      if (DANGEROUS_KEYS.has(key)) continue;
      cleaned[key] = sanitizeValue(val, depth + 1);
    }
    return Object.assign({}, cleaned);
  }
  return value;
}

/**
 * Middleware that recursively sanitizes all string fields in req.body.
 */
function sanitizeBody(req, _res, next) {
  if (!req.body || typeof req.body !== 'object') return next();
  req.body = sanitizeValue(req.body);
  next();
}

module.exports = { sanitizeBody, sanitizeString };
