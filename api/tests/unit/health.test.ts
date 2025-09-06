import { describe, it, expect, beforeEach } from 'vitest';
import app from '../../src/index';
import type { Env } from '../../src/index';

describe('Health Routes', () => {
  let mockEnv: Env;

  beforeEach(() => {
    mockEnv = {
      ENVIRONMENT: 'test',
      API_VERSION: 'v1',
      LOG_LEVEL: 'error',
      CORS_ORIGIN: '*',
      JWT_ALGORITHM: 'HS256',
      RATE_LIMIT_REQUESTS: '1000',
      RATE_LIMIT_WINDOW: '900',
      MAX_FILE_SIZE: '10485760',
      SUPPORTED_FILE_TYPES: 'image/jpeg,image/png,image/webp,audio/mpeg,audio/wav',
      JWT_SECRET: 'test-jwt-secret',
      OPENAI_API_KEY: 'test-openai-key',
      ANTHROPIC_API_KEY: 'test-anthropic-key',
      DATABASE_URL: 'test-database-url',
      ENCRYPTION_KEY: 'test-encryption-key-32-characters!',
    } as any; // Simplified mock environment
  });

  it('should return health status on GET /', async () => {
    const req = new Request('http://localhost/');
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(200);
    
    const json = await res.json();
    expect(json).toMatchObject({
      name: 'MICHIBIKI API',
      version: 'v1',
      environment: 'test',
      status: 'healthy'
    });
    expect(json.timestamp).toBeDefined();
  });

  it('should return API info on GET /api', async () => {
    const req = new Request('http://localhost/api');
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(200);
    
    const json = await res.json();
    expect(json).toMatchObject({
      name: 'MICHIBIKI API',
      version: 'v1',
      environment: 'test'
    });
    expect(json.endpoints).toBeInstanceOf(Array);
    expect(json.endpoints.length).toBeGreaterThan(0);
  });

  it('should return basic health check', async () => {
    const req = new Request('http://localhost/health');
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(200);
    
    const json = await res.json();
    expect(json).toMatchObject({
      status: 'healthy',
      environment: 'test',
      version: 'v1'
    });
    expect(json.timestamp).toBeDefined();
  });

  it('should return 404 for unknown routes', async () => {
    const req = new Request('http://localhost/unknown-route');
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(404);
    
    const json = await res.json();
    expect(json).toMatchObject({
      error: 'Not Found',
      status: 404,
      path: '/unknown-route',
      method: 'GET'
    });
  });

  it('should include CORS headers', async () => {
    const req = new Request('http://localhost/', {
      headers: {
        'Origin': 'https://example.com'
      }
    });
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://example.com');
  });

  it('should handle OPTIONS requests', async () => {
    const req = new Request('http://localhost/api/test', {
      method: 'OPTIONS',
      headers: {
        'Origin': 'https://example.com',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type',
      }
    });
    const res = await app.request(req, mockEnv);
    
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://example.com');
    expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
  });
});