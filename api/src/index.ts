import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import { secureHeaders } from 'hono/secure-headers';
import { timing } from 'hono/timing';
// import { requestId } from 'hono/request-id'; // Note: not available in this version

// Import route handlers
import { authRoutes } from './routes/auth';
import { userRoutes } from './routes/users';
import { chatRoutes } from './routes/chat';
import { mediaRoutes } from './routes/media';
import { healthRoutes } from './routes/health';

// TODO: Re-enable shared package import when workspace is properly configured
// import type { ... } from '@michibiki/shared';

// Import middleware
import { errorHandler } from './middleware/error-handler';
import { rateLimiter } from './middleware/rate-limiter';
import { authentication } from './middleware/auth';

// Import Durable Objects
export { UserSessionDurableObject } from './workers/user-session-do';
export { ChatRoomDurableObject } from './workers/chat-room-do';
export { RateLimiterDurableObject } from './workers/rate-limiter-do';

// Cloudflare Workers environment bindings
export interface Env {
  // Durable Objects
  USER_SESSIONS: DurableObjectNamespace;
  CHAT_ROOMS: DurableObjectNamespace;
  RATE_LIMITER: DurableObjectNamespace;
  
  // R2 Storage
  MEDIA_BUCKET: R2Bucket;
  ASSETS_BUCKET: R2Bucket;
  
  // D1 Database
  DB: D1Database;
  
  // KV Storage
  CACHE: KVNamespace;
  SESSIONS: KVNamespace;
  
  // Analytics
  ANALYTICS: AnalyticsEngineDataset;
  
  // Environment Variables
  ENVIRONMENT: string;
  LOG_LEVEL: string;
  API_VERSION: string;
  CORS_ORIGIN: string;
  JWT_ALGORITHM: string;
  RATE_LIMIT_REQUESTS: string;
  RATE_LIMIT_WINDOW: string;
  MAX_FILE_SIZE: string;
  SUPPORTED_FILE_TYPES: string;
  
  // Secrets (set via wrangler secret put)
  JWT_SECRET: string;
  OPENAI_API_KEY: string;
  ANTHROPIC_API_KEY: string;
  DATABASE_URL: string;
  ENCRYPTION_KEY: string;
}

// Create Hono app instance
const app = new Hono();

// Global middleware
app.use('*', timing());
// app.use('*', requestId()); // Commented out - not available in this version
app.use('*', logger());
app.use('*', secureHeaders());
app.use('*', prettyJSON());

// CORS configuration
app.use('*', cors({
  origin: '*', // Simplified for now - TODO: implement proper origin checking
  allowHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  exposeHeaders: ['Content-Length', 'X-Request-Id'],
  maxAge: 86400,
  credentials: true,
}));

// Rate limiting middleware (applied to API routes)
app.use('/api/*', rateLimiter);

// API routes
app.route('/health', healthRoutes);
app.route('/api/auth', authRoutes);

// Protected routes (require authentication)
app.use('/api/users/*', authentication);
app.use('/api/chat/*', authentication);
app.use('/api/media/*', authentication);

app.route('/api/users', userRoutes);
app.route('/api/chat', chatRoutes);
app.route('/api/media', mediaRoutes);

// Root endpoint
app.get('/', (c) => {
  const env = c.env as unknown as Env;
  return c.json({
    name: 'MICHIBIKI API',
    version: env?.API_VERSION || 'v1',
    environment: env?.ENVIRONMENT || 'development',
    timestamp: new Date().toISOString(),
    status: 'healthy'
  });
});

// API info endpoint
app.get('/api', (c) => {
  const env = c.env as unknown as Env;
  return c.json({
    name: 'MICHIBIKI API',
    version: env?.API_VERSION || 'v1',
    environment: env?.ENVIRONMENT || 'development',
    endpoints: [
      'GET /health - Health check',
      'POST /api/auth/login - User login',
      'POST /api/auth/register - User registration',
      'POST /api/auth/refresh - Refresh token',
      'GET /api/users/me - Get current user',
      'PUT /api/users/me - Update current user',
      'POST /api/chat/rooms - Create chat room',
      'GET /api/chat/rooms - List chat rooms',
      'GET /api/chat/rooms/:id - Get chat room',
      'POST /api/chat/rooms/:id/messages - Send message',
      'GET /api/chat/rooms/:id/messages - Get messages',
      'POST /api/media/upload - Upload file',
      'GET /api/media/:id - Get file',
    ],
    documentation: 'https://docs.michibiki.app/api',
    support: 'https://support.michibiki.app'
  });
});

// 404 handler
app.notFound((c) => {
  return c.json(
    {
      error: 'Not Found',
      message: 'The requested resource could not be found.',
      status: 404,
      path: c.req.path,
      method: c.req.method,
      timestamp: new Date().toISOString()
    },
    404
  );
});

// Global error handler
app.onError(errorHandler);

// Export the app as the default export for Cloudflare Workers
export default app;