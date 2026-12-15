import js from '@eslint/js'
import eslintConfigPrettier from 'eslint-config-prettier'
import eslintPluginAstro from 'eslint-plugin-astro'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig([
  globalIgnores(['dist/', '.astro/', 'node_modules/', '.pnpm-store/']),

  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,

  {
    files: ['**/*.astro'],
    processor: 'astro/client-side-ts',
  },

  {
    files: ['**/*.astro/*.ts', '*.astro/*.ts'],
    languageOptions: {
      parser: tseslint.parser,
      globals: globals.browser,
      parserOptions: {
        sourceType: 'module',
      },
    },
  },

  {
    files: ['**/*.astro/*.js', '*.astro/*.js'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        sourceType: 'module',
      },
    },
  },

  {
    files: ['*.config.mjs', 'tests/**/*.ts'],
    languageOptions: {
      globals: globals.node,
    },
  },

  eslintConfigPrettier,
])
