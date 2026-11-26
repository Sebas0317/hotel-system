'use strict';

const crypto = require('node:crypto');

/**
 * Core Provenance & Watermark Security Module
 * 
 * Contains cryptographic watermark payload protected with AES-256-GCM.
 * Only the creator possessing the 3 security challenge answers can decrypt or modify it.
 */

const SALT = 'ecobosque_sn2_salt_2026';

// AES-256-GCM Encrypted Signature Payload (Encrypted using creator secret challenge key)
const ENCRYPTED_SIGNATURE = {
  iv: '6194089e32e559686f369294',
  tag: '02d90ed484e12b9750178ec98ba6f265',
  ciphertext: 'f022d1721960bba3f1e44b826614a0538b0401122a7c363c9a7be7cef6fe60bae3abeda09e4f73a9280ce99d47cfc855cba6bd2592dcd51648c348cc62548397da7736c4ce5fd73e'
};

// Compact verification fingerprint (SHA-256 digest of ciphertext)
const ENGINE_FINGERPRINT = 'sn2_f_' + crypto.createHash('sha256').update(ENCRYPTED_SIGNATURE.ciphertext).digest('hex').substring(0, 8);

/**
 * Verifies secret answers and decrypts author identity
 * @param {string} q1 - Muñeco de la infancia (e.g. barney)
 * @param {string} q2 - Primer nombre de mascota (e.g. lorenzo)
 * @param {string} q3 - Viaje 2008 (e.g. cartago)
 * @returns {Object|null} Decrypted provenance payload or null if invalid
 */
function verifyAndDecryptSignature(q1, q2, q3) {
  try {
    const rawKey = [q1, q2, q3].map(s => String(s || '').trim().toLowerCase()).join(':');
    const key = crypto.pbkdf2Sync(rawKey, SALT, 100000, 32, 'sha256');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ENCRYPTED_SIGNATURE.iv, 'hex'));
    decipher.setAuthTag(Buffer.from(ENCRYPTED_SIGNATURE.tag, 'hex'));
    
    let decrypted = decipher.update(ENCRYPTED_SIGNATURE.ciphertext, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return JSON.parse(decrypted);
  } catch (_err) {
    return null;
  }
}

/**
 * Returns public system fingerprint for runtime health/headers
 */
function getEngineFingerprint() {
  return ENGINE_FINGERPRINT;
}

module.exports = {
  ENCRYPTED_SIGNATURE,
  verifyAndDecryptSignature,
  getEngineFingerprint
};
