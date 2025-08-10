import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config([
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'src/frontend/**', // Frontend has its own config
      'src/backend/**'   // Backend has its own config
    ]
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      prettier
    ],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node
      },
      parser: tseslint.parser
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn'
    }
  },
  {
    files: ['src/shared/**/*'],
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'error'
    }
  }
]);