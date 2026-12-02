import crypto from 'node:crypto';

function getExportSigningSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.APP_ENCRYPTION_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build') {
      throw new Error('AUTH_SECRET or APP_ENCRYPTION_KEY must be configured for export link signing.');
    }
    return 'elder-care-export-secret-salt-key';
  }
  return secret;
}

/**
 * Creates a signed export download URL with a 15-minute expiration timestamp.
 */
export function createSignedExportLink(
  profileId: string,
  format: string,
  expiresInSeconds: number = 900 // 15 minutes default
): string {
  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `${profileId}:${format.toLowerCase()}:${expires}`;
  const secret = getExportSigningSecret();
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  return `/api/profiles/${profileId}/export?format=${format.toLowerCase()}&expires=${expires}&signature=${signature}`;
}

/**
 * Verifies the validity and expiration of a signed export URL.
 */
export function verifySignedExportLink(
  profileId: string,
  format: string,
  expiresStr: string | null,
  signature: string | null
): boolean {
  if (!expiresStr || !signature) return false;

  const expires = parseInt(expiresStr, 10);
  if (isNaN(expires)) return false;

  // Check if expired
  const now = Math.floor(Date.now() / 1000);
  if (now > expires) return false;

  const payload = `${profileId}:${format.toLowerCase()}:${expires}`;
  const secret = getExportSigningSecret();
  const expectedSignature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  try {
    return (
      expectedSignature.length === signature.length &&
      crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature))
    );
  } catch {
    return false;
  }
}
