import { createHash } from 'node:crypto';
export class RateLimiter {
  private entries = new Map<string, { count: number; resetAt: number }>();
  take(key: string, limit: number, windowMs: number, now = Date.now()) {
    for (const [k, value] of this.entries) if (value.resetAt <= now) this.entries.delete(k);
    const value = this.entries.get(key) ?? { count: 0, resetAt: now + windowMs };
    if (!this.entries.has(key) && this.entries.size >= 10000) return false;
    value.count++;
    this.entries.set(key, value);
    return value.count <= limit;
  }
}
const globalRate = globalThis as unknown as { rateLimiter?: RateLimiter };
export const rateLimiter = (globalRate.rateLimiter ??= new RateLimiter());
export function fingerprint(value: string) {
  return createHash('sha256').update(value).digest('hex');
}
export function clientKey(request: Request) {
  return fingerprint(
    process.env.TRUST_PROXY === 'true'
      ? (request.headers.get('x-forwarded-for')?.split(',')[0].trim().slice(0, 100) ?? 'unknown')
      : 'local',
  );
}
