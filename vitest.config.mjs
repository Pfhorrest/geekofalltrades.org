import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['_site/__scripts/**/*.test.ts'],
    coverage: {
      reporter: ['text', 'html'],
      reportsDirectory: './ts-coverage',
    },
  },
});

