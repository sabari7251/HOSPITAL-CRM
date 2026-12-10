/**
 * End-to-End (E2E) Encryption System
 * Phase 3 Tasks #1-4: AES-256-GCM encryption with key management
 *
 * COMPLIANCE:
 * - HIPAA 164.312(a)(2)(ii) - Encryption at rest
 * - GDPR Article 32 - Cryptographic security
 * - NIST SP 800-38D - GCM mode
 * - NIST SP 800-132 - PBKDF2 key derivation
 */

import crypto from 'crypto';
import { ImmutableAuditLogger, AuditEventType } from './auditLogger';

/**
 * Encryption configuration
 */
export interface EncryptionConfig {
  algorithm: 'aes-256-gcm';
  keyLength: number; // 32 bytes for AES-256
  ivLength: number; // 16 bytes
  authTagLength: number; // 16 bytes
  saltLength: number; // 16 bytes
  iterations: number; // PBKDF2 iterations (min 600k per NIST)
  digest: string; // hash algorithm for PBKDF2
}

const DEFAULT_ENCRYPTION_CONFIG: EncryptionConfig = {
  algorithm: 'aes-256-gcm',
  keyLength: 32, // 256 bits
  ivLength: 16, // 128 bits
  authTagLength: 16, // 128 bits
  saltLength: 16, // 128 bits
  iterations: 600000, // NIST SP 800-132 minimum
  digest: 'sha256',
};

/**
 * Encrypted data structure
 */
export interface EncryptedData {
  ciphertext: string; // Base64 encoded
  iv: string; // Base64 encoded initialization vector
  authTag: string; // Base64 encoded authentication tag
  salt: string; // Base64 encoded salt
  algorithm: string;
  version: number;
  timestamp: number;
}

/**
 * Key derivation result
 */
export interface DerivedKey {
  key: Buffer;
  salt: Buffer;
  iterations: number;
  timestamp: number;
}

/**
 * Key metadata for rotation tracking
 */
export interface KeyMetadata {
  id: string;
  keyHash: string;
  createdAt: number;
  rotatedAt: number;
  algorithm: string;
  iterations: number;
  status: 'ACTIVE' | 'ROTATED' | 'EXPIRED';
}

/**
 * E2E Encryption Manager
 */
export class E2EEncryptionManager {
  private static config: EncryptionConfig = DEFAULT_ENCRYPTION_CONFIG;
  private static masterKey: Buffer | null = null;
  private static keyMetadata: Map<string, KeyMetadata> = new Map();
  private static encryptionCache: Map<string, EncryptedData> = new Map();
  private static keyRotationInterval: number = 90 * 24 * 60 * 60 * 1000; // 90 days

  /**
   * Initialize encryption manager with master key
   */
  static initialize(masterPassword: string, config?: Partial<EncryptionConfig>): void {
    if (!masterPassword || masterPassword.length < 16) {
      throw new Error('Master password must be at least 16 characters');
    }

    this.config = { ...DEFAULT_ENCRYPTION_CONFIG, ...config };

    // Derive master key from password using PBKDF2
    const masterSalt = crypto.randomBytes(this.config.saltLength);
    this.masterKey = this.deriveKey(masterPassword, masterSalt);

    // Store key metadata
    const keyHash = crypto.createHash('sha256').update(this.masterKey).digest('hex');
    this.keyMetadata.set('master', {
      id: 'master',
      keyHash,
      createdAt: Date.now(),
      rotatedAt: Date.now(),
      algorithm: this.config.algorithm,
      iterations: this.config.iterations,
      status: 'ACTIVE',
    });

    ImmutableAuditLogger.log({
      eventType: AuditEventType.SYSTEM_CONFIG_CHANGE,
      action: 'E2E encryption manager initialized',
      status: 'SUCCESS',
      details: {
        algorithm: this.config.algorithm,
        keyLength: this.config.keyLength,
      },
    });
  }

  /**
   * Task #1: Encrypt data using AES-256-GCM
   */
  static encrypt(plaintext: string | Buffer, additionalData?: string): EncryptedData {
    if (!this.masterKey) {
      throw new Error('Encryption manager not initialized');
    }

    try {
      // Generate random IV and salt
      const iv = crypto.randomBytes(this.config.ivLength);
      const salt = crypto.randomBytes(this.config.saltLength);

      // Derive encryption key
      const encryptionKey = this.deriveKey(Buffer.toString.call(this.masterKey), salt);

      // Create cipher
      const cipher = crypto.createCipheriv(this.config.algorithm, encryptionKey, iv);

      // Add additional authenticated data if provided
      if (additionalData) {
        cipher.setAAD(Buffer.from(additionalData, 'utf-8'));
      }

      // Encrypt
      const plaintextBuffer = typeof plaintext === 'string' ? Buffer.from(plaintext, 'utf-8') : plaintext;
      const ciphertext = Buffer.concat([cipher.update(plaintextBuffer), cipher.final()]);

      // Get authentication tag
      const authTag = cipher.getAuthTag();

      const encrypted: EncryptedData = {
        ciphertext: ciphertext.toString('base64'),
        iv: iv.toString('base64'),
        authTag: authTag.toString('base64'),
        salt: salt.toString('base64'),
        algorithm: this.config.algorithm,
        version: 1,
        timestamp: Date.now(),
      };

      ImmutableAuditLogger.log({
        eventType: AuditEventType.SECURITY_REQUEST_SIGN,
        action: 'Data encrypted with AES-256-GCM',
        status: 'SUCCESS',
        severity: 'LOW',
        details: {
          algorithm: this.config.algorithm,
          size: plaintextBuffer.length,
        },
      });

      return encrypted;
    } catch (error) {
      ImmutableAuditLogger.log({
        eventType: AuditEventType.SYSTEM_ERROR,
        action: 'E2E encryption failed',
        status: 'FAILURE',
        severity: 'HIGH',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });

      throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Decrypt encrypted data
   */
  static decrypt(encrypted: EncryptedData, additionalData?: string): string {
    if (!this.masterKey) {
      throw new Error('Encryption manager not initialized');
    }

    try {
      // Decode components
      const ciphertext = Buffer.from(encrypted.ciphertext, 'base64');
      const iv = Buffer.from(encrypted.iv, 'base64');
      const authTag = Buffer.from(encrypted.authTag, 'base64');
      const salt = Buffer.from(encrypted.salt, 'base64');

      // Derive decryption key
      const decryptionKey = this.deriveKey(Buffer.toString.call(this.masterKey), salt);

      // Create decipher
      const decipher = crypto.createDecipheriv(encrypted.algorithm, decryptionKey, iv);

      // Add additional authenticated data if provided
      if (additionalData) {
        decipher.setAAD(Buffer.from(additionalData, 'utf-8'));
      }

      // Set auth tag
      decipher.setAuthTag(authTag);

      // Decrypt
      const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

      ImmutableAuditLogger.log({
        eventType: AuditEventType.SECURITY_REQUEST_SIGN,
        action: 'Data decrypted successfully',
        status: 'SUCCESS',
        severity: 'LOW',
      });

      return plaintext.toString('utf-8');
    } catch (error) {
      ImmutableAuditLogger.log({
        eventType: AuditEventType.SYSTEM_ERROR,
        action: 'E2E decryption failed',
        status: 'FAILURE',
        severity: 'CRITICAL',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          reason: 'Authentication tag verification failed or corrupted data',
        },
      });

      throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Task #2: Derive key using PBKDF2
   */
  private static deriveKey(password: string | Buffer, salt: Buffer): Buffer {
    const passwordBuffer = typeof password === 'string' ? Buffer.from(password, 'utf-8') : password;

    return crypto.pbkdf2Sync(
      passwordBuffer,
      salt,
      this.config.iterations,
      this.config.keyLength,
      this.config.digest
    );
  }

  /**
   * Task #3: Encrypt patient records
   */
  static encryptPatientRecord(patientData: any, additionalData?: string): EncryptedData {
    const plaintext = JSON.stringify(patientData);
    return this.encrypt(plaintext, additionalData || `patient-${patientData.id}`);
  }

  /**
   * Decrypt patient record
   */
  static decryptPatientRecord(encrypted: EncryptedData, patientId?: string): any {
    const plaintext = this.decrypt(encrypted, patientId ? `patient-${patientId}` : undefined);
    return JSON.parse(plaintext);
  }

  /**
   * Task #3: Encrypt observations
   */
  static encryptObservation(observationData: any, patientId: string): EncryptedData {
    const plaintext = JSON.stringify(observationData);
    return this.encrypt(plaintext, `observation-${patientId}`);
  }

  /**
   * Decrypt observation
   */
  static decryptObservation(encrypted: EncryptedData, patientId: string): any {
    const plaintext = this.decrypt(encrypted, `observation-${patientId}`);
    return JSON.parse(plaintext);
  }

  /**
   * Task #3: Encrypt medications
   */
  static encryptMedication(medicationData: any, patientId: string): EncryptedData {
    const plaintext = JSON.stringify(medicationData);
    return this.encrypt(plaintext, `medication-${patientId}`);
  }

  /**
   * Decrypt medication
   */
  static decryptMedication(encrypted: EncryptedData, patientId: string): any {
    const plaintext = this.decrypt(encrypted, `medication-${patientId}`);
    return JSON.parse(plaintext);
  }

  /**
   * Task #4: Rotate encryption keys
   */
  static rotateKeys(): void {
    if (!this.masterKey) {
      throw new Error('Encryption manager not initialized');
    }

    const masterMetadata = this.keyMetadata.get('master');
    if (!masterMetadata) {
      throw new Error('Master key metadata not found');
    }

    // Check if rotation is needed
    const timeSinceRotation = Date.now() - masterMetadata.rotatedAt;
    if (timeSinceRotation < this.keyRotationInterval) {
      console.log(`Key rotation not needed. Next rotation in ${Math.ceil((this.keyRotationInterval - timeSinceRotation) / (24 * 60 * 60 * 1000))} days`);
      return;
    }

    // Generate new master key
    const newSalt = crypto.randomBytes(this.config.saltLength);
    const newMasterKey = this.deriveKey(Buffer.toString.call(this.masterKey), newSalt);

    // Update metadata
    masterMetadata.rotatedAt = Date.now();
    masterMetadata.status = 'ROTATED';

    // Archive old key and activate new one
    const newKeyHash = crypto.createHash('sha256').update(newMasterKey).digest('hex');
    this.keyMetadata.set(`master-${masterMetadata.rotatedAt}`, {
      id: `master-${masterMetadata.rotatedAt}`,
      keyHash: masterMetadata.keyHash,
      createdAt: masterMetadata.createdAt,
      rotatedAt: masterMetadata.rotatedAt,
      algorithm: this.config.algorithm,
      iterations: this.config.iterations,
      status: 'ROTATED',
    });

    this.masterKey = newMasterKey;
    this.keyMetadata.set('master', {
      id: 'master',
      keyHash: newKeyHash,
      createdAt: Date.now(),
      rotatedAt: Date.now(),
      algorithm: this.config.algorithm,
      iterations: this.config.iterations,
      status: 'ACTIVE',
    });

    ImmutableAuditLogger.log({
      eventType: AuditEventType.SYSTEM_CONFIG_CHANGE,
      action: 'Encryption keys rotated',
      status: 'SUCCESS',
      severity: 'MEDIUM',
      details: {
        newKeyHash,
        previousKeyHash: masterMetadata.keyHash,
      },
    });
  }

  /**
   * Task #4: Get key metadata
   */
  static getKeyMetadata(keyId: string = 'master'): KeyMetadata | undefined {
    return this.keyMetadata.get(keyId);
  }

  /**
   * Get all key metadata
   */
  static getAllKeyMetadata(): KeyMetadata[] {
    return Array.from(this.keyMetadata.values());
  }

  /**
   * Check if key needs rotation
   */
  static isKeyRotationNeeded(): boolean {
    const masterMetadata = this.keyMetadata.get('master');
    if (!masterMetadata) return false;

    const timeSinceRotation = Date.now() - masterMetadata.rotatedAt;
    return timeSinceRotation >= this.keyRotationInterval;
  }

  /**
   * Batch encrypt multiple records
   */
  static batchEncrypt(
    records: Array<{ id: string; data: any; type: string }>
  ): Array<{ id: string; encrypted: EncryptedData; type: string }> {
    return records.map((record) => {
      let encrypted: EncryptedData;

      switch (record.type) {
        case 'patient':
          encrypted = this.encryptPatientRecord(record.data);
          break;
        case 'observation':
          encrypted = this.encryptObservation(record.data, record.data.patientId);
          break;
        case 'medication':
          encrypted = this.encryptMedication(record.data, record.data.patientId);
          break;
        default:
          encrypted = this.encrypt(JSON.stringify(record.data));
      }

      return {
        id: record.id,
        encrypted,
        type: record.type,
      };
    });
  }

  /**
   * Batch decrypt multiple records
   */
  static batchDecrypt(
    encryptedRecords: Array<{ id: string; encrypted: EncryptedData; type: string }>
  ): Array<{ id: string; data: any; type: string }> {
    return encryptedRecords.map((record) => {
      let data: any;

      switch (record.type) {
        case 'patient':
          data = this.decryptPatientRecord(record.encrypted, record.encrypted.ciphertext.substring(0, 20));
          break;
        case 'observation':
          data = this.decryptObservation(record.encrypted, record.encrypted.ciphertext.substring(0, 20));
          break;
        case 'medication':
          data = this.decryptMedication(record.encrypted, record.encrypted.ciphertext.substring(0, 20));
          break;
        default:
          data = JSON.parse(this.decrypt(record.encrypted));
      }

      return {
        id: record.id,
        data,
        type: record.type,
      };
    });
  }

  /**
   * Get encryption statistics
   */
  static getStatistics(): {
    masterKeyActive: boolean;
    masterKeyNeedsRotation: boolean;
    totalKeys: number;
    activeKeys: number;
    encryptedItemsCount: number;
  } {
    const allKeys = Array.from(this.keyMetadata.values());
    const activeKeys = allKeys.filter((k) => k.status === 'ACTIVE').length;

    return {
      masterKeyActive: this.masterKey !== null,
      masterKeyNeedsRotation: this.isKeyRotationNeeded(),
      totalKeys: allKeys.length,
      activeKeys,
      encryptedItemsCount: this.encryptionCache.size,
    };
  }
}

export default E2EEncryptionManager;
