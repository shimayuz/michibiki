export interface Env {
  // This interface should match the main Env interface
}

export class RateLimiterDurableObject {
  private state: DurableObjectState;
  // private env: Env; // Currently unused

  constructor(state: DurableObjectState, _env: Env) {
    this.state = state;
    // this.env = _env; // Currently unused
  }

  async fetch(request: Request): Promise<Response> {
    try {
      const url = new URL(request.url);
      
      if (url.pathname === '/ping') {
        return new Response('pong', { status: 200 });
      }

      if (url.pathname === '/check' && request.method === 'POST') {
        const body = await request.json() as {
          key: string;
          max: number;
          window: number;
        };

        const result = await this.checkRateLimit(body.key, body.max, body.window);
        return new Response(JSON.stringify(result), {
          headers: { 'Content-Type': 'application/json' },
        });
      }

      return new Response('Not Found', { status: 404 });
    } catch (error) {
      console.error('RateLimiterDurableObject error:', error);
      return new Response('Internal Server Error', { status: 500 });
    }
  }

  private async checkRateLimit(_key: string, maxRequests: number, windowSeconds: number): Promise<{
    allowed: boolean;
    count: number;
    resetTime: number;
    remainingRequests: number;
  }> {
    const now = Date.now();
    const windowMs = windowSeconds * 1000;
    const windowStart = Math.floor(now / windowMs) * windowMs;
    const windowEnd = windowStart + windowMs;

    // Get current request count for this window
    const currentCount = (await this.state.storage.get<number>(`count:${windowStart}`)) || 0;

    if (currentCount >= maxRequests) {
      return {
        allowed: false,
        count: currentCount,
        resetTime: windowEnd,
        remainingRequests: 0,
      };
    }

    // Increment the counter
    const newCount = currentCount + 1;
    await this.state.storage.put(`count:${windowStart}`, newCount);

    // Set expiration for cleanup (cleanup previous windows)
    this.state.storage.setAlarm(windowEnd + windowMs);

    return {
      allowed: true,
      count: newCount,
      resetTime: windowEnd,
      remainingRequests: Math.max(0, maxRequests - newCount),
    };
  }

  async alarm(): Promise<void> {
    // Cleanup old rate limit windows
    const now = Date.now();
    const keys = await this.state.storage.list();
    
    for (const [key] of keys) {
      if (key.toString().startsWith('count:')) {
        const windowStart = parseInt(key.toString().split(':')[1]);
        // Delete windows that are more than 2 windows old
        if (now - windowStart > 1800000) { // 30 minutes
          await this.state.storage.delete(key);
        }
      }
    }
  }
}