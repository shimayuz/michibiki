import type { ErrorHandler } from 'hono';
import type { Env } from '../index';

export const errorHandler: ErrorHandler = (err, c) => {
  console.error('Unhandled error:', err);

  // Log error to analytics if available
  const env = c.env as unknown as Env;
  if (env?.ANALYTICS) {
    try {
      env.ANALYTICS.writeDataPoint({
        blobs: [c.req.path, c.req.method, err.message],
        doubles: [1], // error count
        indexes: ['error'],
      });
    } catch (analyticsError) {
      console.error('Failed to log analytics:', analyticsError);
    }
  }

  // Don't expose internal errors in production
  if (env?.ENVIRONMENT === 'production') {
    return c.json(
      {
        error: 'Internal Server Error',
        message: 'An unexpected error occurred',
        status: 500,
        timestamp: new Date().toISOString(),
        requestId: 'unknown',
      },
      500
    );
  }

  // In development, expose more details
  return c.json(
    {
      error: err.name || 'Internal Server Error',
      message: err.message || 'An unexpected error occurred',
      status: 500,
      timestamp: new Date().toISOString(),
      requestId: c.get('requestId'),
      stack: err.stack,
    },
    500
  );
};