import { defineConfig } from 'vite';
export default defineConfig({ base: './', define: { __V__: JSON.stringify(Date.now().toString(36)) }, build: { target: 'es2022', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 } });
