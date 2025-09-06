import { beforeAll, afterAll } from 'vitest';

export default async function globalSetup() {
  console.log('Setting up global test environment...');
  
  // Global setup tasks
  beforeAll(() => {
    // Set test environment variables
    process.env.NODE_ENV = 'test';
    process.env.ENVIRONMENT = 'test';
    
    // Mock console methods in test environment if needed
    if (process.env.VITEST_SILENT === 'true') {
      console.log = () => {};
      console.info = () => {};
      console.warn = () => {};
    }
  });

  afterAll(() => {
    console.log('Cleaning up global test environment...');
  });
}