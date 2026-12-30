import type { ErrorSeed } from '../types.ts';

export const cryptoErrors: readonly ErrorSeed[] = [
  {
    code: 'ERR_CRYPTO_TIMING_SAFE_EQUAL_LENGTH',
    category: 'crypto',
    template: 'Input buffers must have the same byte length',
  },
  { code: 'ERR_CRYPTO_HASH_FINALIZED', category: 'crypto', template: 'Digest already called' },
  { code: 'ERR_CRYPTO_HASH_UPDATE_FAILED', category: 'crypto', template: 'Hash update failed' },
  {
    code: 'ERR_CRYPTO_INVALID_STATE',
    category: 'crypto',
    template: 'Invalid state for operation {operation}',
  },
  { code: 'ERR_CRYPTO_INVALID_DIGEST', category: 'crypto', template: 'Invalid digest: {algorithm}' },
  {
    // Thrown by crypto.createHash() with an unsupported algorithm (no err.code).
    id: 'CRYPTO_DIGEST_METHOD_NOT_SUPPORTED',
    category: 'crypto',
    template: 'Digest method not supported',
  },
  { code: 'ERR_CRYPTO_INVALID_JWK', category: 'crypto', template: 'Invalid JWK data' },
  {
    code: 'ERR_CRYPTO_INVALID_KEY_OBJECT_TYPE',
    category: 'crypto',
    template: 'Invalid key object type {actual}, expected {expected}.',
  },
  { code: 'ERR_CRYPTO_SIGN_KEY_REQUIRED', category: 'crypto', template: 'No key provided to sign' },
  { code: 'ERR_CRYPTO_SCRYPT_NOT_SUPPORTED', category: 'crypto', template: 'Scrypt algorithm not supported' },
  { code: 'ERR_CRYPTO_PBKDF2_ERROR', category: 'crypto', template: 'PBKDF2 error' },
  { code: 'ERR_CRYPTO_INVALID_MAC', category: 'crypto', template: 'Invalid MAC: {algorithm}' },
  { code: 'ERR_CRYPTO_MAC_FINALIZED', category: 'crypto', template: 'MAC already finalized' },
  { code: 'ERR_CRYPTO_MAC_UPDATE_FAILED', category: 'crypto', template: 'MAC update failed' },
  { code: 'ERR_CRYPTO_ENGINE_UNKNOWN', category: 'crypto', template: 'Engine "{engine}" was not found' },
  { code: 'ERR_NO_CRYPTO', category: 'crypto', template: 'Node.js is not compiled with OpenSSL crypto support' },
];
