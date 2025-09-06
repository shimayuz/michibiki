import type { MiddlewareHandler } from 'hono';
import type { Env } from '../index';

export const rateLimiter: MiddlewareHandler = async (c, next): Promise<void | Response> => {
  const clientIP = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown';
  const rateLimitKey = `rate_limit:${clientIP}`;
  
  const env = c.env as unknown as Env;
  const maxRequests = parseInt(env?.RATE_LIMIT_REQUESTS || '100');
  const windowSeconds = parseInt(env?.RATE_LIMIT_WINDOW || '900'); // 15 minutes

  if (!env?.RATE_LIMITER) {
    // Skip rate limiting if not configured
    await next();
    return;
  }

  try {
    // Use Durable Object for distributed rate limiting
    const rateLimiterId = env.RATE_LIMITER.idFromName(rateLimitKey);
    const rateLimiterStub = env.RATE_LIMITER.get(rateLimiterId);
      
      const request = new Request(`http://localhost/check`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          key: rateLimitKey,
          max: maxRequests,
          window: windowSeconds,
        }),
      });

      const response = await rateLimiterStub.fetch(request);
      const result = await response.json() as { 
        allowed: boolean; 
        count: number; 
        resetTime: number;
        remainingRequests: number;
      };

      // Set rate limit headers
      c.header('X-RateLimit-Limit', maxRequests.toString());
      c.header('X-RateLimit-Remaining', result.remainingRequests.toString());
      c.header('X-RateLimit-Reset', Math.ceil(result.resetTime / 1000).toString());

      if (!result.allowed) {
        return c.json(
          {
            error: 'Rate Limit Exceeded',
            message: `Too many requests. Limit: ${maxRequests} requests per ${Math.floor(windowSeconds / 60)} minutes.`,
            status: 429,
            retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
            timestamp: new Date().toISOString(),
          },
          429
        );
      }
    } catch (error) {
      // Fallback to KV-based rate limiting if Durable Object fails
      console.warn('Durable Object rate limiter failed, falling back to KV:', error);
      
      if (!env?.CACHE) {
        // No fallback available, continue
        await next();
        return;
      }
      
      try {
        const key = `rate_limit:${clientIP}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
        const current = await env.CACHE.get(key);
        const count = current ? parseInt(current) : 0;

        if (count >= maxRequests) {
          return c.json(
            {
              error: 'Rate Limit Exceeded',
              message: `Too many requests. Limit: ${maxRequests} requests per ${Math.floor(windowSeconds / 60)} minutes.`,
              status: 429,
              timestamp: new Date().toISOString(),
            },
            429
          );
        }

        // Increment counter
        await env.CACHE.put(key, (count + 1).toString(), {
          expirationTtl: windowSeconds,
        });

        // Set headers for KV fallback
        c.header('X-RateLimit-Limit', maxRequests.toString());
        c.header('X-RateLimit-Remaining', (maxRequests - count - 1).toString());
      } catch (kvError) {
        console.error('Both Durable Object and KV rate limiting failed:', kvError);
        // Continue without rate limiting in case of total failure
      }
    }

  await next();
};