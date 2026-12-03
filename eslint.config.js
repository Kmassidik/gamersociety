import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	js.configs.recommended,
	...tseslint.configs.recommended,
	{
		files: ['src/**/*.ts'],
		languageOptions: {
			globals: { ...globals.node, ...globals.browser }
		},
		rules: {
			'max-depth': ['error', 2],
			complexity: ['error', 8],
			'no-else-return': 'error',
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/consistent-type-imports': 'error',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }]
		}
	},
	{
		files: ['src/**/*.d.ts', 'src/**/*.test.ts'],
		rules: {
			'@typescript-eslint/no-explicit-any': 'off'
		}
	}
);
