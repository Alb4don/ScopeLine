import { defineConfig } from 'vitest/config';
import { META_POLICY, SECURITY_HEADERS } from './config/security-policy.js';

const contentSecurityPolicyTag = () => ({
  name: 'content-security-policy-tag',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: { 'http-equiv': 'Content-Security-Policy', content: META_POLICY },
      injectTo: 'head-prepend',
    },
  ],
});

export default defineConfig({
  plugins: [contentSecurityPolicyTag()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    modulePreload: { polyfill: false },
    sourcemap: false,
  },
  preview: { headers: SECURITY_HEADERS },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.js', 'tests/property/**/*.test.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      exclude: ['src/main.js'],
      thresholds: { lines: 90, functions: 90, branches: 85, statements: 90 },
    },
  },
});
