import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['packages/*/test/**/*.test.{js,ts}', 'scripts/**/*.test.js', 'apps/docs/src/**/*.test.ts'] },
});
