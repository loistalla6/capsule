import { defineConfig } from 'vitest/config';

// Tests des règles Firestore : lancés via l'émulateur (npm run test:rules).
export default defineConfig({
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 20000, hookTimeout: 60000, fileParallelism: false },
});
