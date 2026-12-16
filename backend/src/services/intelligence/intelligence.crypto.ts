// backend/src/services/intelligence/intelligence.crypto.ts
// MediVault AI — AES-256-GCM Envelope Encryption for Structured Clinical Intelligence
// Ensures ZERO plaintext PHI at rest in PostgreSQL.

import crypto from 'crypto';
import { getMasterKek, wrapDek, unwrapDek } from '../../utils/vaultCrypto';
import { AppError } from '../../utils/appError';

export interface EncryptedIntelligenceEnvelope {
  encryptedPayload: string; // Base64 ciphertext
  encryptedDek: string; // Base64 wrapped DEK
  dekNonce: string; // Base64 (12 bytes)
  dekAuthTag: string; // Base64 (16 bytes)
  payloadNonce: string; // Base64 (12 bytes)
  payloadAuthTag: string; // Base64 (16 bytes)
}

/**
 * Encrypts arbitrary clinical JSON object at rest using AES-256-GCM envelope encryption.
 * Generates an ephemeral 256-bit DEK, encrypts the UTF-8 serialized JSON payload,
 * binds canonical AAD (MEDIVAULT:INTEL:V1:<docId>:<ownerId>), and wraps the DEK under the Master KEK.
 */
export function encryptIntelligencePayload(
  payload: Record<string, unknown> | Array<unknown>,
  documentId: string,
  ownerId: string
): EncryptedIntelligenceEnvelope {
  const masterKek = getMasterKek();
  const plaintextBuffer = Buffer.from(JSON.stringify(payload), 'utf8');

  // 1. Generate ephemeral 256-bit DEK & 96-bit nonce
  const dek = crypto.randomBytes(32);
  const payloadNonce = crypto.randomBytes(12);

  try {
    // 2. Canonical AAD binding documentId and ownerId
    const aadHeader = Buffer.from('MEDIVAULT:INTEL:V1:', 'utf8');
    const docIdBuf = Buffer.from(documentId, 'utf8');
    const ownerIdBuf = Buffer.from(ownerId, 'utf8');
    const aad = Buffer.concat([
      aadHeader,
      Buffer.from([docIdBuf.length]),
      docIdBuf,
      Buffer.from([ownerIdBuf.length]),
      ownerIdBuf,
    ]);

    // 3. Encrypt payload
    const cipher = crypto.createCipheriv('aes-256-gcm', dek, payloadNonce, { authTagLength: 16 });
    cipher.setAAD(aad);

    const ciphertext = Buffer.concat([cipher.update(plaintextBuffer), cipher.final()]);
    const payloadAuthTag = cipher.getAuthTag();

    // 4. Wrap DEK under Master KEK
    const wrappedDek = wrapDek(dek, masterKek);

    return {
      encryptedPayload: ciphertext.toString('base64'),
      encryptedDek: wrappedDek.encryptedDek,
      dekNonce: wrappedDek.dekNonce,
      dekAuthTag: wrappedDek.dekAuthTag,
      payloadNonce: payloadNonce.toString('base64'),
      payloadAuthTag: payloadAuthTag.toString('base64'),
    };
  } finally {
    // Scrub memory
    dek.fill(0);
    plaintextBuffer.fill(0);
  }
}

/**
 * Authenticated decryption of encrypted intelligence JSON payload.
 * Verifies authentication tag and canonical AAD before parsing JSON.
 * Throws immediately if data was tampered with or corrupted.
 */
export function decryptIntelligencePayload<T = unknown>(
  envelope: EncryptedIntelligenceEnvelope,
  documentId: string,
  ownerId: string
): T {
  const masterKek = getMasterKek();

  // 1. Unwrap DEK
  const dek = unwrapDek(envelope.encryptedDek, envelope.dekNonce, envelope.dekAuthTag, masterKek);

  const ciphertext = Buffer.from(envelope.encryptedPayload, 'base64');
  const nonce = Buffer.from(envelope.payloadNonce, 'base64');
  const authTag = Buffer.from(envelope.payloadAuthTag, 'base64');

  if (nonce.length !== 12 || authTag.length !== 16) {
    throw new AppError('Invalid payload nonce or auth tag length', 500, 'CRYPTO_PAYLOAD_ERROR');
  }

  // 2. Reconstruct canonical AAD
  const aadHeader = Buffer.from('MEDIVAULT:INTEL:V1:', 'utf8');
  const docIdBuf = Buffer.from(documentId, 'utf8');
  const ownerIdBuf = Buffer.from(ownerId, 'utf8');
  const aad = Buffer.concat([
    aadHeader,
    Buffer.from([docIdBuf.length]),
    docIdBuf,
    Buffer.from([ownerIdBuf.length]),
    ownerIdBuf,
  ]);

  // 3. Decrypt and verify
  const decipher = crypto.createDecipheriv('aes-256-gcm', dek, nonce, { authTagLength: 16 });
  decipher.setAAD(aad);
  decipher.setAuthTag(authTag);

  let decryptedBuffer: Buffer;
  try {
    decryptedBuffer = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    throw new AppError(
      'Document intelligence decryption failed: Payload tampered or invalid key',
      500,
      'CRYPTO_AUTH_FAILED'
    );
  } finally {
    dek.fill(0);
  }

  try {
    const jsonString = decryptedBuffer.toString('utf8');
    decryptedBuffer.fill(0);
    return JSON.parse(jsonString) as T;
  } catch {
    throw new AppError('Decrypted payload is not valid JSON', 500, 'DATA_CORRUPTION');
  }
}
