// File: src/lib/passwordUtils.ts
import crypto from 'crypto';

/**
 * Generates a random 32-byte salt, Base64 encoded.
 * Matches common legacy logic like VB.NET: GenerateSalt()
 */
export function generateSalt(): string {
  return crypto.randomBytes(32).toString('base64');
}

/**
 * Hashes the password using SHA256 with the provided salt.
 * Matches logic: SHA256(password + salt) -> Hex String
 */
export function hashPassword(password: string, salt: string): string {
  // 1. Combine exactly like legacy systems often do (password directly concatenated with salt)
  const combined = password + salt; 
  
  // 2. CRITICAL: Use 'hex' encoding for the output
  return crypto.createHash('sha256').update(combined, 'utf8').digest('hex');
}

/**
 * Verifies a login attempt.
 */
export function verifyPassword(password: string, storedHash: string, storedSalt: string): boolean {
  const newHash = hashPassword(password, storedSalt);
  return newHash === storedHash;
}