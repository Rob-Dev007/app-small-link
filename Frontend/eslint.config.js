import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

// ESLint 10 (configuración "flat"). ESLint ya reconoce el JSX por sí mismo,
// así que no hace falta eslint-plugin-react (ni sus reglas de prop-types).
export default defineConfig([
    globalIgnores(['dist']),
    {
        files: ['**/*.{js,jsx}'],
        extends: [
            js.configs.recommended,
            reactHooks.configs.flat.recommended,
            reactRefresh.configs.vite,
        ],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
    },
    {
        // Archivos de configuración que se ejecutan en Node
        files: ['*.config.js', 'build/**/*.js'],
        languageOptions: { globals: globals.node },
    },
]);
