import { defineConfig } from 'vite'; import { hash, current } from './scripts/rules.mjs';
const V = Date.now().toString(36); if (hash() !== current()) throw Error('Правила в shared изменились: запустите node scripts/rules.mjs');
export default defineConfig({ base: './', define: { __V__: JSON.stringify(V) }, plugins: [{ name: 'version', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ b: V, r: current() }) }); } }], build: { target: 'es2022', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 } });
