import type { MiddlewareHandler } from 'hono';
import type { Env } from '../index';

// TODO: Uncomment when JWT implementation is added
// interface JWTPayload {
//   sub: string; // user ID
//   email: string;
//   iat: number;
//   exp: number;
// }

export const authentication: MiddlewareHandler = async (c, next): Promise<void | Response> => {
  const authorization = c.req.header('Authorization');
  
  if (!authorization || !authorization.startsWith('Bearer ')) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header',
        status: 401,
        timestamp: new Date().toISOString(),
      },
      401
    );
  }

  const token = authorization.slice(7); // Remove 'Bearer ' prefix
  const env = c.env as unknown as Env;

  try {
    // TODO: Implement proper JWT verification
    // This is a placeholder implementation
    
    // For now, we'll do a simple check that the token exists
    if (!token || token === 'invalid') {
      throw new Error('Invalid token');
    }

    // Check if token is in sessions KV (for logout functionality) if available
    if (env?.SESSIONS) {
      const sessionKey = `session:${token}`;
      const session = await env.SESSIONS.get(sessionKey);
      
      if (!session) {
        throw new Error('Session not found or expired');
      }

      const sessionData = JSON.parse(session);
      
      // Add user context to request
      c.set('user', {
        id: sessionData.userId,
        email: sessionData.email,
      });
    } else {
      // Fallback when no SESSIONS KV is available
      c.set('user', {
        id: 'test-user-id',
        email: 'test@example.com',
      });
    }

    // TODO: Implement proper JWT verification using c.env.JWT_SECRET
    // const payload = await verifyJWT(token, c.env.JWT_SECRET);
    // c.set('user', { id: payload.sub, email: payload.email });

    await next();
  } catch (error) {
    return c.json(
      {
        error: 'Unauthorized',
        message: 'Invalid or expired token',
        status: 401,
        timestamp: new Date().toISOString(),
      },
      401
    );
  }
};

// TODO: Implement JWT verification function
// async function verifyJWT(token: string, secret: string): Promise<JWTPayload> {
//   // Implement JWT verification logic
//   throw new Error('JWT verification not implemented');
// }