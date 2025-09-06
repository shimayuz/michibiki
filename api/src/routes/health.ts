import { Hono } from 'hono';
import type { Env } from '../index';

const health = new Hono();

// Basic health check
health.get('/', (c) => {
  const env = c.env as unknown as Env;
  return c.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: env?.ENVIRONMENT || 'development',
    version: env?.API_VERSION || 'v1',
  });
});

// Detailed health check with dependencies
health.get('/detailed', async (c) => {
  const env = c.env as unknown as Env;
  const checks = {
    database: false,
    cache: false,
    storage: false,
    durableObjects: false,
  };

  try {
    // Check D1 database
    if (env?.DB) {
      const dbResult = await env.DB.prepare('SELECT 1 as test').first();
      checks.database = dbResult?.test === 1;
    }
  } catch (error) {
    checks.database = false;
  }

  try {
    // Check KV cache
    if (env?.CACHE) {
      await env.CACHE.put('health-check', 'ok', { expirationTtl: 60 });
      const cacheResult = await env.CACHE.get('health-check');
      checks.cache = cacheResult === 'ok';
    }
  } catch (error) {
    checks.cache = false;
  }

  try {
    // Check R2 storage
    if (env?.MEDIA_BUCKET) {
      await env.MEDIA_BUCKET.head('health-check');
      checks.storage = true;
    }
  } catch (error) {
    // If object doesn't exist, that's fine - bucket is accessible
    checks.storage = true;
  }

  try {
    // Check Durable Objects
    if (env?.RATE_LIMITER) {
      const rateLimiterId = env.RATE_LIMITER.idFromName('health-check');
      const rateLimiterStub = env.RATE_LIMITER.get(rateLimiterId);
      await rateLimiterStub.fetch(new Request('http://localhost/ping'));
      checks.durableObjects = true;
    }
  } catch (error) {
    checks.durableObjects = false;
  }

  const allHealthy = Object.values(checks).every(Boolean);
  return c.json({
    status: allHealthy ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    environment: env?.ENVIRONMENT || 'development',
    version: env?.API_VERSION || 'v1',
    checks,
  }, allHealthy ? 200 : 503);
});

export { health as healthRoutes };