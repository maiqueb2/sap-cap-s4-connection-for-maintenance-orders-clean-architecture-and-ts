import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default [
    { languageOptions: { globals: globals.node } },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['**/*.{ts}'],
        languageOptions: {
            parserOptions: {
                project: './tsconfig.json',
                tsconfigRootDir: __dirname
            }
        }
    },
    {
        files: ['**/*.{mjs,js,ts}'],
        rules: {
            '@typescript-eslint/ban-types': 'off',
            '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'explicit', overrides: { constructors: 'no-public' } }],
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/no-namespace': 'off',
            '@typescript-eslint/no-unused-vars': ['error', { caughtErrors: 'all', caughtErrorsIgnorePattern: '^ignore', ignoreRestSiblings: true }],
            '@typescript-eslint/no-var-requires': 'off',
            'curly': ['error', 'all'],
            'eol-last': 'error',
            indent: ['error', 4, { SwitchCase: 1 }],
            'linebreak-style': 'off',
            'max-len': ['error', { code: 120, ignoreComments: true, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true }],
            'max-lines-per-function': ['warn', 30],
            'no-console': 'error',
            'object-curly-spacing': ['error', 'always'],
            quotes: ['error', 'single'],
            'quote-props': ['error', 'as-needed'],
            semi: ['error', 'always'],
            'sort-imports': ['error', { memberSyntaxSortOrder: ['single', 'all', 'multiple', 'none'], allowSeparatedGroups: true }]
        }
    },
    {
        ignores: ['@cds-models/**', 'gen/**', 'node_modules/**']
    }
];
