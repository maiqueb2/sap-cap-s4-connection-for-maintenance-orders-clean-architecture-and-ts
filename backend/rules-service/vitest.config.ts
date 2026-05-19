import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@tests': path.resolve(__dirname, './test'),
            '@models': path.resolve(__dirname, './@cds-models')
        }
    },
    test: {
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html'],
            thresholds: { global: { lines: 50, functions: 50, branches: 50, statements: 50 } }
        }
    }
});
