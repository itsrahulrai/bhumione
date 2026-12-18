import crypto from 'crypto';
import { env } from '../config/env';

function getEncryptionKey(): Buffer {
  const raw = env.SOCIAL_TOKEN_ENCRYPTION_KEY || env.JWT_ACCESS_SECRET;
  return crypto.createHash('sha256').update(raw).digest();
}

export function encryptToken(plainText: string | null | undefined): string | null {
  if (!plainText) return null;
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptToken(cipherText: string | null | undefined): string | null {
  if (!cipherText) return null;
  const parts = cipherText.split(':');
  if (parts.length !== 3) return null;
  const [ivB64, tagB64, dataB64] = parts;
  const key = getEncryptionKey();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export interface OAuthStatePayload {
  tenantId: number;
  userId: number;
  platform: 'meta' | 'linkedin' | 'youtube';
  ts: number;
  nonce: string;
}

export function signOAuthState(payload: Omit<OAuthStatePayload, 'ts' | 'nonce'>): string {
  const full: OAuthStatePayload = {
    ...payload,
    ts: Date.now(),
    nonce: crypto.randomBytes(8).toString('hex'),
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifyOAuthState(state: string): OAuthStatePayload {
  const [body, sig] = state.split('.');
  if (!body || !sig) throw new Error('Invalid OAuth state parameter');
  const expectedSig = crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(body)
    .digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    throw new Error('OAuth state signature mismatch');
  }
  const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as OAuthStatePayload;
  if (Date.now() - parsed.ts > 15 * 60 * 1000) {
    throw new Error('OAuth session expired. Please try connecting again.');
  }
  return parsed;
}

export function verifyMetaWebhookSignature(rawBody: string, signatureHeader?: string): boolean {
  if (!env.META_APP_SECRET || !signatureHeader) return false;
  const expected =
    'sha256=' +
    crypto.createHmac('sha256', env.META_APP_SECRET).update(rawBody, 'utf8').digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expected));
  } catch {
    return false;
  }
}
