import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default [
  { ignores: ['**/node_modules/**', '**/dist/**', '**/reports/**', '**/.*/**', 'Ex3/test-results/**', 'Ex3/playwright-report/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['Ex0/src/**/*.{ts,tsx}', 'Ex1/frontend/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['Ex0/vite.config.ts', 'Ex1/src/**/*.js', 'Ex1/frontend/vite.config.js', 'Ex1/test/**/*.js', 'Ex2/**/*.{ts,js}', 'Ex3/**/*.{js,jsx,mjs}'], languageOptions: { globals: globals.node } },
  { files: ['Ex3/tests/unit/**/*.{js,jsx}'], languageOptions: { globals: globals.browser } },
  { files: ['Ex3/tests/e2e/**/*.js'], languageOptions: { globals: { document: 'readonly' } } },
  // These expressions reject path controls and escape terminal controls in reviewed diffs.
  { files: ['Ex2/src/component-server.ts', 'Ex2/src/qa.ts'], rules: { 'no-control-regex': 'off' } },
]
