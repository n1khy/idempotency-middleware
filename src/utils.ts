import { createHash, randomUUID } from 'node:crypto';

export function sanitizeKey(key: string): string {
    return key.replace(/[^a-zA-Z0-9_-]/g, '').trim().toLowerCase();
}

export function generateIdempotencyKey(): string {
    return 'idempotency-' + randomUUID();
}

/**
 * Deterministically serializes an object into canonical JSON with sorted keys.
 */
export function canonicalizeJson(value: any): string {
    if (value === null || typeof value !== 'object') {
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return '[' + value.map(canonicalizeJson).join(',') + ']';
    }
    const keys = Object.keys(value).sort();
    const entries = keys.map(k => `${JSON.stringify(k)}:${canonicalizeJson(value[k])}`);
    return '{' + entries.join(',') + '}';
}

/**
 * Computes a deterministic SHA-256 hex digest of a request payload.
 */
export function hashPayload(payload: any): string {
    if (payload === undefined || payload === null) {
        return '';
    }
    const canonical = typeof payload === 'string' ? payload : canonicalizeJson(payload);
    return createHash('sha256').update(canonical).digest('hex');
}
