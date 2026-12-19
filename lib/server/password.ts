import crypto from "crypto";

const SCRYPT_KEY_LENGTH = 64;

/**
 * Hash a plaintext password using Node's built-in scrypt with a random 16-byte salt.
 * Stored format: scrypt$<saltHex>$<hashHex>
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

/**
 * Check whether a stored value is already a scrypt hash.
 */
export function isPasswordHashed(value: string | null | undefined): boolean {
  return Boolean(value && value.startsWith("scrypt$") && value.split("$").length === 3);
}

/**
 * Verify a candidate password against a stored scrypt hash using timing-safe comparison.
 */
export function verifyPassword(candidate: string, storedHash: string | null | undefined): boolean {
  if (!candidate || !storedHash) return false;
  if (!isPasswordHashed(storedHash)) {
    return false;
  }

  const [, salt, originalHex] = storedHash.split("$");
  if (!salt || !originalHex) return false;

  try {
    const derived = crypto.scryptSync(candidate, salt, SCRYPT_KEY_LENGTH);
    const original = Buffer.from(originalHex, "hex");
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}
