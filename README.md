# @n1khy/idempotency-middleware

Experimental TypeScript request idempotency middleware for Express and Hono.

> **Experimental (`alpha`)**: Do not use for payments, sensitive multi-tenant data, or production-critical operations in its current form. In-memory locking is process-local; `RedisCache` needs ownership-safe locking and failure recovery before it can provide reliable distributed guarantees. Response delivery and cache persistence are not transactional, response replay is intended for text rather than arbitrary binary streams, and no exactly-once guarantee is provided.

## Install

```bash
npm install @n1khy/idempotency-middleware@alpha
```

Requires Node.js `>=20`.

## Usage

Keyed requests require an application-provided `resolveScope` returning a verified identity or tenant string from your authentication layer (never a caller-supplied header). The cache key hashes `[scope, method, url, idempotencyKey]`, and request body hashes are checked to detect conflicting payload reuse.

### Express

```ts
import express from 'express';
import { expressIdempotency } from '@n1khy/idempotency-middleware';

const app = express();
app.use(express.json());
// Run authentication middleware first.
app.use(
  expressIdempotency({
    resolveScope: (req) => req.authenticatedPrincipalId,
  })
);
```

### Hono

```ts
import { Hono } from 'hono';
import { honoIdempotency } from '@n1khy/idempotency-middleware';

const app = new Hono();
// Run authentication middleware first and populate trusted context.
app.use(
  '*',
  honoIdempotency({
    resolveScope: (c) => c.get('authenticatedPrincipalId'),
  })
);
```

## Exported API

- Middleware: `expressIdempotency` (alias: `expressIdempotencyMiddleware`), `honoIdempotency` (alias: `honoIdempotencyMiddleware`)
- Core manager & locking: `IdempotencyManager`, `InFlightLock`
- Cache adapters: `MemoryCache` (alias: `MemoryStorageAdapter`), `RedisCache`
- Types: `IdempotencyOptions`, `IdempotencyRecord`, `ICache`, `RedisClientLike`, `ProblemDetails`
- Errors: `IdempotencyError`, `IdempotencyKeyConflictError`, `IdempotencyKeyLockedError`, `MissingIdempotencyKeyError`
- Utilities: `sanitizeKey`, `generateIdempotencyKey`, `canonicalizeJson`, `hashPayload`

## License

[Apache-2.0](LICENSE)
