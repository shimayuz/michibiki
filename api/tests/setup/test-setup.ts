import { beforeEach, afterEach, vi } from 'vitest';

// Mock implementations for Cloudflare Workers APIs
const mockKV = {
  get: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  list: vi.fn(),
};

const mockR2 = {
  get: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  head: vi.fn(),
  list: vi.fn(),
};

const mockD1 = {
  prepare: vi.fn(() => ({
    bind: vi.fn().mockReturnThis(),
    first: vi.fn(),
    all: vi.fn(),
    run: vi.fn(),
  })),
  exec: vi.fn(),
  batch: vi.fn(),
};

const mockDurableObject = {
  get: vi.fn(),
  idFromName: vi.fn(),
  idFromString: vi.fn(),
  newUniqueId: vi.fn(),
};

const mockAnalytics = {
  writeDataPoint: vi.fn(),
};

// Setup function to run before each test
beforeEach(() => {
  // Reset all mocks
  vi.clearAllMocks();
  
  // Setup default mock implementations
  mockKV.get.mockResolvedValue(null);
  mockKV.put.mockResolvedValue(undefined);
  mockKV.delete.mockResolvedValue(undefined);
  mockKV.list.mockResolvedValue({ keys: [] });

  mockR2.get.mockResolvedValue(null);
  mockR2.put.mockResolvedValue({ key: 'test-key' });
  mockR2.delete.mockResolvedValue(undefined);
  mockR2.head.mockResolvedValue({ size: 0 });
  mockR2.list.mockResolvedValue({ objects: [] });

  mockD1.prepare().first.mockResolvedValue({ test: 1 });
  mockD1.prepare().all.mockResolvedValue({ results: [] });
  mockD1.prepare().run.mockResolvedValue({ success: true });

  mockDurableObject.get.mockReturnValue({
    fetch: vi.fn().mockResolvedValue(new Response('{"success": true}')),
  });
  mockDurableObject.idFromName.mockReturnValue('test-id');

  mockAnalytics.writeDataPoint.mockResolvedValue(undefined);

  // Make mocks available globally for tests
  (global as any).mockEnv = {
    CACHE: mockKV,
    SESSIONS: mockKV,
    MEDIA_BUCKET: mockR2,
    ASSETS_BUCKET: mockR2,
    DB: mockD1,
    USER_SESSIONS: mockDurableObject,
    CHAT_ROOMS: mockDurableObject,
    RATE_LIMITER: mockDurableObject,
    ANALYTICS: mockAnalytics,
    
    // Environment variables
    ENVIRONMENT: 'test',
    LOG_LEVEL: 'error',
    API_VERSION: 'v1',
    CORS_ORIGIN: '*',
    JWT_ALGORITHM: 'HS256',
    RATE_LIMIT_REQUESTS: '1000',
    RATE_LIMIT_WINDOW: '900',
    MAX_FILE_SIZE: '10485760',
    SUPPORTED_FILE_TYPES: 'image/jpeg,image/png,image/webp,audio/mpeg,audio/wav',
    
    // Test secrets
    JWT_SECRET: 'test-jwt-secret-key-for-testing-only',
    OPENAI_API_KEY: 'test-openai-key',
    ANTHROPIC_API_KEY: 'test-anthropic-key',
    DATABASE_URL: 'test-database-url',
    ENCRYPTION_KEY: 'test-encryption-key-32-characters!',
  };
});

// Cleanup function to run after each test
afterEach(() => {
  // Clean up any test-specific state
  vi.clearAllTimers();
  vi.restoreAllMocks();
});

// Export mocks for use in tests
export {
  mockKV,
  mockR2,
  mockD1,
  mockDurableObject,
  mockAnalytics,
};