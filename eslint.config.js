import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import noLoops from 'eslint-plugin-no-loops';
import react from 'eslint-plugin-react';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{ ignores: ['.reports', 'dist', 'dist-pwa', 'playwright-report', 'public', 'scripts', 'test-results'] },
	js.configs.recommended,
	tseslint.configs.recommendedTypeChecked,
	{
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			globals: globals.browser,
			parserOptions: {
				projectService: true,
				tsconfigRootDir: import.meta.dirname,
			},
		},
		plugins: { 'no-loops': noLoops },
		rules: {
			'@typescript-eslint/explicit-member-accessibility': 'warn',
			'@typescript-eslint/no-empty-function': 'off',
			'@typescript-eslint/no-explicit-any': 'off',
			'@typescript-eslint/no-unused-vars': 'off',
			'no-empty': 'off',
			'no-prototype-builtins': 'off',
		},
	},
	{
		files: ['**/*.js'],
		extends: [tseslint.configs.disableTypeChecked],
		languageOptions: { globals: globals.node },
	},
	{
		files: ['**/*.tsx'],
		extends: [react.configs.flat.recommended, react.configs.flat['jsx-runtime'], jsxA11y.flatConfigs.recommended],
		rules: {
			'@typescript-eslint/no-unsafe-member-access': 'warn',
			'react/no-unused-state': 'error',
		},
		settings: { react: { version: 'detect' } },
	},
);
