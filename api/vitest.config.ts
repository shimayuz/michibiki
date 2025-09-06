import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    // Test environment configuration - using node environment for simplicity
    environment: 'node',
    globals: true,
    
    // Test files and patterns
    include: [
      'tests/**/*.{test,spec}.{js,ts}',
      'src/**/*.{test,spec}.{js,ts}'
    ],
    exclude: [
      'node_modules/**',
      'dist/**',
      '.wrangler/**',
      'coverage/**'
    ],
    
    // Test execution configuration
    testTimeout: 10000,
    hookTimeout: 10000,
    teardownTimeout: 5000,
    
    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
      exclude: [
        'coverage/**',
        'dist/**',
        '.wrangler/**',
        'node_modules/**',
        'tests/**',
        '**/*.d.ts',
        '**/*.config.{js,ts}',
        'src/types/**',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
    
    // Setup files
    // setupFiles: ['./tests/setup/test-setup.ts'], // Disabled for now
    
    // Parallel execution
    pool: 'threads',
    poolOptions: {
      threads: {
        singleThread: false,
        minThreads: 1,
        maxThreads: 4,
      },
    },
    
    // Watch mode configuration
    watch: false,
    watchExclude: [
      'node_modules/**',
      'dist/**',
      '.wrangler/**',
      'coverage/**',
    ],
    
    // Reporter configuration
    reporter: ['verbose', 'json', 'html'],
    outputFile: {
      json: './test-results/results.json',
      html: './test-results/results.html',
    },
    
    // Retry configuration
    retry: 1,
    bail: 5,
  },
  
  // Resolve configuration
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@tests': path.resolve(__dirname, './tests'),
      '@shared': path.resolve(__dirname, '../shared/src'),
    },
  },
  
  // Define configuration for different test types
  define: {
    __TEST_ENV__: '"test"',
    __VERSION__: '"test"',
  },
  
  // ESBuild configuration for TypeScript
  esbuild: {
    target: 'esnext',
    format: 'esm',
    sourcemap: true,
  },
});