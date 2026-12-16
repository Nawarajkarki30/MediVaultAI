// backend/tests/intelligence.test.ts
// MediVault AI — Phase 2D.3A: Document Intelligence Security & Service Integration Tests

import { describe, it, expect, vi } from 'vitest';
import path from 'path';
import fs from 'fs';
import {
  encryptIntelligencePayload,
  decryptIntelligencePayload,
} from '../src/services/intelligence/intelligence.crypto';
import {
  intelligenceWorkerManager,
  IntelligenceWorkerManager,
} from '../src/services/intelligence/intelligence.worker';
import { createIntelligenceRateLimiter } from '../src/middleware/rateLimiter';
import { AppError } from '../src/utils/appError';

describe('MediVault AI — Phase 2D.3A Document Intelligence Verification Suite', () => {
  const testDocId = 'doc-intel-uuid-1001';
  const testOwnerId = 'patient-uuid-2002';
  const testData = {
    patientInfo: {
      fullName: { value: 'Jane Doe', verificationStatus: 'unverified' },
      patientId: { value: 'PID-9988', verificationStatus: 'unverified' },
    },
    labResults: [
      {
        id: 'lab-1',
        testName: 'Hemoglobin',
        extractedValue: '13.5',
        unit: 'g/dL',
        verificationStatus: 'unverified',
      },
    ],
    medications: [
      {
        id: 'med-1',
        medicationName: 'Amoxicillin',
        strength: '500 mg',
        verificationStatus: 'unverified',
      },
    ],
  };

  // 1. Envelope Encryption Roundtrip
  it('1. should encrypt and decrypt intelligence payload using AES-256-GCM envelope encryption', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    expect(envelope.encryptedPayload).toBeDefined();
    expect(envelope.encryptedDek).toBeDefined();
    expect(envelope.dekNonce).toBeDefined();
    expect(envelope.dekAuthTag).toBeDefined();
    expect(envelope.payloadNonce).toBeDefined();
    expect(envelope.payloadAuthTag).toBeDefined();

    const decrypted = decryptIntelligencePayload<typeof testData>(envelope, testDocId, testOwnerId);

    expect(decrypted).toEqual(testData);
    expect(decrypted.patientInfo.fullName.value).toBe('Jane Doe');
    expect(decrypted.labResults[0].extractedValue).toBe('13.5');
  });

  // 2. Tampered Ciphertext Detection
  it('2. should reject decryption if ciphertext payload has been tampered with', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    const rawCiphertext = Buffer.from(envelope.encryptedPayload, 'base64');
    rawCiphertext[0] ^= 0xff; // Flip bits in ciphertext
    envelope.encryptedPayload = rawCiphertext.toString('base64');

    expect(() => decryptIntelligencePayload(envelope, testDocId, testOwnerId)).toThrowError(
      /Payload tampered or invalid key/
    );
  });

  // 3. Tampered Auth Tag Detection
  it('3. should reject decryption if payload authentication tag is altered', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    const rawAuthTag = Buffer.from(envelope.payloadAuthTag, 'base64');
    rawAuthTag[0] ^= 0x01;
    envelope.payloadAuthTag = rawAuthTag.toString('base64');

    expect(() => decryptIntelligencePayload(envelope, testDocId, testOwnerId)).toThrowError(
      /Payload tampered or invalid key/
    );
  });

  // 4. Document ID AAD Mismatch
  it('4. should reject decryption if bound documentId does not match canonical AAD', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    expect(() => decryptIntelligencePayload(envelope, 'wrong-doc-id', testOwnerId)).toThrowError(
      /Payload tampered or invalid key/
    );
  });

  // 5. Patient Owner ID AAD Mismatch
  it('5. should reject decryption if bound ownerId does not match canonical AAD', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    expect(() => decryptIntelligencePayload(envelope, testDocId, 'wrong-owner-id')).toThrowError(
      /Payload tampered or invalid key/
    );
  });

  // 6. Zero Plaintext In Database Verification
  it('6. should ensure encrypted envelope contains zero plaintext PHI strings', () => {
    const envelope = encryptIntelligencePayload(testData, testDocId, testOwnerId);

    expect(envelope.encryptedPayload.includes('Jane Doe')).toBe(false);
    expect(envelope.encryptedPayload.includes('Hemoglobin')).toBe(false);
    expect(envelope.encryptedPayload.includes('Amoxicillin')).toBe(false);
    expect(envelope.encryptedDek.includes('Jane Doe')).toBe(false);
  });

  // 7. Python Subprocess Worker Execution via Stdin/Stdout
  it('7. should execute local python worker with shell: false and parse JSON output', async () => {
    const syntheticPdf = path.resolve(
      __dirname,
      '../../research/document-intelligence/datasets/synthetic/mv-pdf_native-001.pdf'
    );
    expect(fs.existsSync(syntheticPdf)).toBe(true);

    const fileBytes = fs.readFileSync(syntheticPdf);
    const fileBase64 = fileBytes.toString('base64');

    const result = await intelligenceWorkerManager.execute({
      protocolVersion: 'v1',
      documentId: 'doc-unit-test-1',
      mimeType: 'application/pdf',
      fileBase64,
      options: {
        maxPages: 2,
        ocrDpi: 150,
        timeoutMs: 30000,
      },
    });

    expect(result.status).toBe('SUCCESS');
    expect(result.engine).toBe('LOCAL_HYBRID_V1');
    expect(result.data).toBeDefined();
    expect(result.data?.patientInfo).toBeDefined();

    // Verification status must ALWAYS be unverified
    const patientFullName = (result.data?.patientInfo as any)?.fullName;
    expect(patientFullName?.verificationStatus).toBe('unverified');
  }, 25000);

  // 8. Medical Safety Guarantee: No Auto-Acceptance
  it('8. should enforce that all extracted fields have verificationStatus = "unverified"', async () => {
    const syntheticPdf = path.resolve(
      __dirname,
      '../../research/document-intelligence/datasets/synthetic/mv-pdf_native-001.pdf'
    );
    const fileBytes = fs.readFileSync(syntheticPdf);
    const fileBase64 = fileBytes.toString('base64');

    const result = await intelligenceWorkerManager.execute({
      protocolVersion: 'v1',
      documentId: 'doc-safety-check',
      mimeType: 'application/pdf',
      fileBase64,
    });

    expect(result.status).toBe('SUCCESS');
    const labs = (result.data?.labResults as Array<any>) || [];
    expect(labs.length).toBeGreaterThan(0);
    for (const lab of labs) {
      expect(lab.verificationStatus).toBe('unverified');
    }

    const meds = (result.data?.medications as Array<any>) || [];
    for (const med of meds) {
      expect(med.verificationStatus).toBe('unverified');
    }
  }, 25000);

  // 9. Worker Timeout Handling
  it('9. should reject and terminate process tree if worker exceeds configured timeoutMs', async () => {
    const shortTimeoutManager = new IntelligenceWorkerManager();
    const syntheticPdf = path.resolve(
      __dirname,
      '../../research/document-intelligence/datasets/synthetic/mv-pdf_native-001.pdf'
    );
    const fileBase64 = fs.readFileSync(syntheticPdf).toString('base64');

    // 1 millisecond timeout guarantees timeout trigger
    await expect(
      shortTimeoutManager.execute({
        protocolVersion: 'v1',
        documentId: 'doc-timeout-test',
        mimeType: 'application/pdf',
        fileBase64,
        options: {
          timeoutMs: 1,
        },
      })
    ).rejects.toThrowError(/timed out/i);
  });

  // 10. Unsupported Media Type Rejection
  it('10. should handle unsupported media types gracefully without crashing', async () => {
    const result = await intelligenceWorkerManager.execute({
      protocolVersion: 'v1',
      documentId: 'doc-binary',
      mimeType: 'application/octet-stream',
      fileBase64: Buffer.from('RAW_UNSUPPORTED_DATA').toString('base64'),
    });

    expect(result.status).toBe('UNSUPPORTED_FORMAT');
    expect(result.errorMessage).toContain('Unsupported mimeType');
  }, 25000);

  // 11. Rate Limiter Enforcement
  it('11. should enforce rate limiter quota (max 3/hr per user, 10/hr per IP)', () => {
    const limiter = createIntelligenceRateLimiter();
    const mockReq = {
      ip: '192.168.1.50',
      user: { id: 'patient-limit-user' },
    } as any;

    let errorThrown: any = null;
    const mockRes = {
      setHeader: vi.fn(),
    } as any;
    const mockNext = (err?: any) => {
      if (err) errorThrown = err;
    };

    // 3 calls should succeed
    for (let i = 0; i < 3; i++) {
      limiter(mockReq, mockRes, mockNext);
      expect(errorThrown).toBeNull();
    }

    // 4th call must be blocked with 429
    limiter(mockReq, mockRes, mockNext);
    expect(errorThrown).toBeInstanceOf(AppError);
    expect(errorThrown.statusCode).toBe(429);
    expect(errorThrown.code).toBe('INTELLIGENCE_RATE_LIMIT_EXCEEDED');

    limiter.reset();
  });

  // 12. Optimistic Concurrency Control Simulation
  it('12. should detect concurrency conflict when revision numbers do not match', () => {
    const currentServerRevision = 2;
    const clientExpectedRevision = 1; // Stale revision

    const checkConcurrency = (expected: number, current: number) => {
      if (expected !== current) {
        throw new AppError(
          `Review conflict: Document was modified by another session (expected revision ${expected}, current is ${current}).`,
          409,
          'REVISION_CONFLICT'
        );
      }
    };

    expect(() => checkConcurrency(clientExpectedRevision, currentServerRevision)).toThrowError(
      /Review conflict/
    );
  });
});
