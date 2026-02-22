import globals from 'globals';

import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';

/** @type {import('eslint').Linter.Config[]} */
export default [
  { files: ['**/*.{ts,tsx}'] },
  { languageOptions: { globals: globals.browser } },
  ...tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  { ignores: ['node_modules/', 'build/', 'dist/'] },
  {
    plugins: {
      'react-hooks': pluginReactHooks,
    },
  },
  {
    rules: {
      'react/react-in-jsx-scope': 'off',
      'max-lines-per-function': [
        'error',
        { max: 300, skipComments: true, skipBlankLines: true },
      ],
      'max-lines': [
        'error',
        { max: 600, skipComments: true, skipBlankLines: true },
      ],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowHigherOrderFunctions: false,
          allowTypedFunctionExpressions: true,
        },
      ],
      // ✅ React best practices
      'react-hooks/rules-of-hooks': 'error',
    },
  },
];
