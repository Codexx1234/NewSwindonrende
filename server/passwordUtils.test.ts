import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword } from './passwordUtils';

describe('passwordUtils', () => {
  describe('hashPassword', () => {
    it('should return a hashed string different from plain text', () => {
      const password = 'mySecretPassword123!';
      const hashed = hashPassword(password);

      expect(hashed).toBeDefined();
      expect(typeof hashed).toBe('string');
      expect(hashed).not.toBe(password);
      expect(hashed.length).toBeGreaterThan(0);
    });

    it('should generate different hashes for the same password due to salting', () => {
      const password = 'mySecretPassword123!';
      const hash1 = hashPassword(password);
      const hash2 = hashPassword(password);

      expect(hash1).not.toBe(hash2);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password and hash', () => {
      const password = 'mySecretPassword123!';
      const hashed = hashPassword(password);

      const isValid = verifyPassword(password, hashed);
      expect(isValid).toBe(true);
    });

    it('should return false for incorrect password', () => {
      const password = 'mySecretPassword123!';
      const wrongPassword = 'wrongPassword123!';
      const hashed = hashPassword(password);

      const isValid = verifyPassword(wrongPassword, hashed);
      expect(isValid).toBe(false);
    });

    it('should return false when verifying an invalid hash format', () => {
      const password = 'mySecretPassword123!';
      const invalidHash = 'not-a-bcrypt-hash';

      const isValid = verifyPassword(password, invalidHash);
      expect(isValid).toBe(false);
    });
  });
});
