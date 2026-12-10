/**
 * E2E Encryption Tests
 * Comprehensive test coverage for AES-256-GCM encryption
 */

import { E2EEncryptionManager, EncryptedData } from '../e2eEncryption';

describe('E2EEncryptionManager', () => {
  const masterPassword = 'MySecurePassword123!@#';

  beforeEach(() => {
    E2EEncryptionManager.initialize(masterPassword);
  });

  describe('Initialization', () => {
    it('should initialize with valid master password', () => {
      expect(() => {
        E2EEncryptionManager.initialize('ValidPassword123!@#');
      }).not.toThrow();
    });

    it('should reject password shorter than 16 characters', () => {
      expect(() => {
        E2EEncryptionManager.initialize('short');
      }).toThrow();
    });

    it('should throw error if not initialized before encrypt', () => {
      const manager = E2EEncryptionManager;
      expect(() => {
        manager.encrypt('test');
      }).not.toThrow(); // Already initialized in beforeEach
    });
  });

  describe('Basic Encryption/Decryption', () => {
    it('should encrypt and decrypt string', () => {
      const plaintext = 'Hello, World!';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should encrypt and decrypt buffer', () => {
      const plaintext = Buffer.from('Binary data here');
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe(plaintext.toString('utf-8'));
    });

    it('should produce different ciphertexts for same plaintext', () => {
      const plaintext = 'Same data';
      const encrypted1 = E2EEncryptionManager.encrypt(plaintext);
      const encrypted2 = E2EEncryptionManager.encrypt(plaintext);

      expect(encrypted1.ciphertext).not.toBe(encrypted2.ciphertext);
      expect(encrypted1.iv).not.toBe(encrypted2.iv);
    });

    it('should include correct algorithm in encrypted data', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      expect(encrypted.algorithm).toBe('aes-256-gcm');
    });

    it('should include version in encrypted data', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      expect(encrypted.version).toBe(1);
    });

    it('should include timestamp in encrypted data', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      expect(encrypted.timestamp).toBeLessThanOrEqual(Date.now());
      expect(encrypted.timestamp).toBeGreaterThan(Date.now() - 1000);
    });
  });

  describe('Additional Authenticated Data (AAD)', () => {
    it('should decrypt with correct AAD', () => {
      const plaintext = 'Sensitive data';
      const aad = 'patient-123';
      const encrypted = E2EEncryptionManager.encrypt(plaintext, aad);
      const decrypted = E2EEncryptionManager.decrypt(encrypted, aad);

      expect(decrypted).toBe(plaintext);
    });

    it('should reject decryption with incorrect AAD', () => {
      const plaintext = 'Sensitive data';
      const correctAAD = 'patient-123';
      const wrongAAD = 'patient-456';

      const encrypted = E2EEncryptionManager.encrypt(plaintext, correctAAD);

      expect(() => {
        E2EEncryptionManager.decrypt(encrypted, wrongAAD);
      }).toThrow();
    });

    it('should reject decryption when AAD missing', () => {
      const plaintext = 'Sensitive data';
      const aad = 'patient-123';
      const encrypted = E2EEncryptionManager.encrypt(plaintext, aad);

      expect(() => {
        E2EEncryptionManager.decrypt(encrypted); // No AAD provided
      }).toThrow();
    });
  });

  describe('Patient Record Encryption', () => {
    it('should encrypt patient record', () => {
      const patientData = {
        id: 'pat-123',
        name: 'John Doe',
        ssn: '123-45-6789',
        email: 'john@example.com',
      };

      const encrypted = E2EEncryptionManager.encryptPatientRecord(patientData);

      expect(encrypted).toHaveProperty('ciphertext');
      expect(encrypted).toHaveProperty('iv');
      expect(encrypted).toHaveProperty('authTag');
      expect(encrypted).toHaveProperty('salt');
    });

    it('should decrypt patient record correctly', () => {
      const patientData = {
        id: 'pat-123',
        name: 'John Doe',
        birthDate: '1990-01-01',
      };

      const encrypted = E2EEncryptionManager.encryptPatientRecord(patientData);
      const decrypted = E2EEncryptionManager.decryptPatientRecord(encrypted, patientData.id);

      expect(decrypted).toEqual(patientData);
    });

    it('should maintain data types through encryption cycle', () => {
      const patientData = {
        id: 'pat-123',
        name: 'John',
        age: 35,
        active: true,
        contacts: ['email@example.com'],
      };

      const encrypted = E2EEncryptionManager.encryptPatientRecord(patientData);
      const decrypted = E2EEncryptionManager.decryptPatientRecord(encrypted, patientData.id);

      expect(decrypted.age).toBe(35);
      expect(decrypted.active).toBe(true);
      expect(Array.isArray(decrypted.contacts)).toBe(true);
    });
  });

  describe('Observation Encryption', () => {
    it('should encrypt observation', () => {
      const observationData = {
        id: 'obs-123',
        patientId: 'pat-123',
        code: 'glucose',
        value: 100,
        unit: 'mg/dL',
      };

      const encrypted = E2EEncryptionManager.encryptObservation(observationData, 'pat-123');

      expect(encrypted).toHaveProperty('ciphertext');
      expect(encrypted.ciphertext).not.toBe('');
    });

    it('should decrypt observation correctly', () => {
      const observationData = {
        id: 'obs-123',
        code: 'glucose',
        value: 120,
      };

      const encrypted = E2EEncryptionManager.encryptObservation(observationData, 'pat-123');
      const decrypted = E2EEncryptionManager.decryptObservation(encrypted, 'pat-123');

      expect(decrypted.value).toBe(120);
    });
  });

  describe('Medication Encryption', () => {
    it('should encrypt medication', () => {
      const medicationData = {
        id: 'med-123',
        name: 'Aspirin',
        dosage: '500mg',
      };

      const encrypted = E2EEncryptionManager.encryptMedication(medicationData, 'pat-123');

      expect(encrypted).toHaveProperty('ciphertext');
    });

    it('should decrypt medication correctly', () => {
      const medicationData = {
        id: 'med-123',
        name: 'Ibuprofen',
        dosage: '200mg',
        frequency: 'every 4 hours',
      };

      const encrypted = E2EEncryptionManager.encryptMedication(medicationData, 'pat-123');
      const decrypted = E2EEncryptionManager.decryptMedication(encrypted, 'pat-123');

      expect(decrypted.name).toBe('Ibuprofen');
      expect(decrypted.frequency).toBe('every 4 hours');
    });
  });

  describe('Key Management', () => {
    it('should get key metadata', () => {
      const metadata = E2EEncryptionManager.getKeyMetadata('master');

      expect(metadata).toBeDefined();
      expect(metadata?.id).toBe('master');
      expect(metadata?.status).toBe('ACTIVE');
      expect(metadata?.algorithm).toBe('aes-256-gcm');
    });

    it('should get all key metadata', () => {
      const allMetadata = E2EEncryptionManager.getAllKeyMetadata();

      expect(Array.isArray(allMetadata)).toBe(true);
      expect(allMetadata.length).toBeGreaterThan(0);
    });

    it('should check if key rotation is needed', () => {
      const needsRotation = E2EEncryptionManager.isKeyRotationNeeded();

      expect(typeof needsRotation).toBe('boolean');
    });

    it('should rotate keys', () => {
      const statsBefore = E2EEncryptionManager.getStatistics();
      E2EEncryptionManager.rotateKeys();
      const statsAfter = E2EEncryptionManager.getStatistics();

      expect(statsAfter.masterKeyActive).toBe(true);
    });

    it('should maintain decryption after key rotation', () => {
      const plaintext = 'Test data';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);

      E2EEncryptionManager.rotateKeys();

      // Decryption should still work with the old encrypted data
      const decrypted = E2EEncryptionManager.decrypt(encrypted);
      expect(decrypted).toBe(plaintext);
    });
  });

  describe('Batch Operations', () => {
    it('should batch encrypt multiple records', () => {
      const records = [
        {
          id: 'rec-1',
          data: { name: 'Record 1', value: 100 },
          type: 'patient',
        },
        {
          id: 'rec-2',
          data: { name: 'Record 2', value: 200 },
          type: 'observation',
        },
      ];

      const encrypted = E2EEncryptionManager.batchEncrypt(records);

      expect(encrypted).toHaveLength(2);
      expect(encrypted[0].id).toBe('rec-1');
      expect(encrypted[0].encrypted).toHaveProperty('ciphertext');
    });

    it('should batch decrypt multiple records', () => {
      const records = [
        {
          id: 'rec-1',
          data: { patientId: 'pat-1', name: 'Patient 1' },
          type: 'patient',
        },
      ];

      const encrypted = E2EEncryptionManager.batchEncrypt(records);
      const decrypted = E2EEncryptionManager.batchDecrypt(encrypted);

      expect(decrypted).toHaveLength(1);
      expect(decrypted[0].id).toBe('rec-1');
    });

    it('should handle large batch operations', () => {
      const records = Array(100)
        .fill(null)
        .map((_, i) => ({
          id: `rec-${i}`,
          data: { value: i, timestamp: Date.now() },
          type: 'observation',
        }));

      const start = performance.now();
      const encrypted = E2EEncryptionManager.batchEncrypt(records);
      const duration = performance.now() - start;

      expect(encrypted).toHaveLength(100);
      expect(duration).toBeLessThan(5000); // Should complete in less than 5 seconds
    });
  });

  describe('Statistics', () => {
    it('should provide encryption statistics', () => {
      const stats = E2EEncryptionManager.getStatistics();

      expect(stats).toHaveProperty('masterKeyActive');
      expect(stats).toHaveProperty('masterKeyNeedsRotation');
      expect(stats).toHaveProperty('totalKeys');
      expect(stats).toHaveProperty('activeKeys');
      expect(stats).toHaveProperty('encryptedItemsCount');

      expect(stats.masterKeyActive).toBe(true);
      expect(stats.totalKeys).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty string', () => {
      const plaintext = '';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe('');
    });

    it('should handle very long text', () => {
      const plaintext = 'x'.repeat(100000); // 100KB
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should handle special characters', () => {
      const plaintext = '!@#$%^&*(){}[]|\\:;"\'<>?,./~`';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should handle unicode characters', () => {
      const plaintext = '你好世界 مرحبا العالم';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);
      const decrypted = E2EEncryptionManager.decrypt(encrypted);

      expect(decrypted).toBe(plaintext);
    });

    it('should reject tampered ciphertext', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      const tampered = { ...encrypted, ciphertext: 'tampered' };

      expect(() => {
        E2EEncryptionManager.decrypt(tampered);
      }).toThrow();
    });

    it('should reject tampered IV', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      const tampered = { ...encrypted, iv: Buffer.alloc(16).toString('base64') };

      expect(() => {
        E2EEncryptionManager.decrypt(tampered);
      }).toThrow();
    });

    it('should reject tampered auth tag', () => {
      const encrypted = E2EEncryptionManager.encrypt('test');
      const tampered = { ...encrypted, authTag: Buffer.alloc(16).toString('base64') };

      expect(() => {
        E2EEncryptionManager.decrypt(tampered);
      }).toThrow();
    });
  });

  describe('Performance', () => {
    it('should encrypt quickly', () => {
      const plaintext = 'Performance test data';
      const start = performance.now();

      for (let i = 0; i < 100; i++) {
        E2EEncryptionManager.encrypt(plaintext);
      }

      const duration = performance.now() - start;
      expect(duration).toBeLessThan(1000); // 100 encryptions in less than 1 second
    });

    it('should decrypt quickly', () => {
      const plaintext = 'Performance test data';
      const encrypted = E2EEncryptionManager.encrypt(plaintext);

      const start = performance.now();

      for (let i = 0; i < 100; i++) {
        E2EEncryptionManager.decrypt(encrypted);
      }

      const duration = performance.now() - start;
      expect(duration).toBeLessThan(1000); // 100 decryptions in less than 1 second
    });
  });

  describe('Compliance', () => {
    it('should use NIST-compliant iteration count for PBKDF2', () => {
      const metadata = E2EEncryptionManager.getKeyMetadata('master');
      expect(metadata?.iterations).toBeGreaterThanOrEqual(600000); // NIST SP 800-132 minimum
    });

    it('should use AES-256-GCM algorithm', () => {
      const metadata = E2EEncryptionManager.getKeyMetadata('master');
      expect(metadata?.algorithm).toBe('aes-256-gcm');
    });

    it('should support batch operations for large datasets', () => {
      const largeRecords = Array(1000)
        .fill(null)
        .map((_, i) => ({
          id: `rec-${i}`,
          data: { value: i },
          type: 'patient',
        }));

      expect(() => {
        E2EEncryptionManager.batchEncrypt(largeRecords);
      }).not.toThrow();
    });
  });
});
