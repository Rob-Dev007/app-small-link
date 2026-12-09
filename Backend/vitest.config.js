import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        setupFiles: ['./tests/setup.js'],
        env: {
            NODE_ENV: 'test',
            JWT_SECRET: 'secreto-solo-para-tests',
            URL_FRONTEND: 'http://localhost:5173',
            EMAIL_ENABLED: 'false',
        },
        testTimeout: 20000,
        hookTimeout: 120000, // la primera vez descarga el binario de MongoDB
    },
});
