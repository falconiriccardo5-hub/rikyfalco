import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const version = new Date().toISOString().slice(0, 16).replace('T', ' ');

/** Genera dist/sw.js con l'elenco dei file da tenere offline e il loro hash. */
function serviceWorker(): Plugin {
  return {
    name: 'moveo-sw',
    apply: 'build',
    closeBundle() {
      const dist = join(import.meta.dirname, 'dist');
      const files: Record<string, string> = {};
      const walk = (d: string) => {
        for (const f of readdirSync(d)) {
          const p = join(d, f);
          if (statSync(p).isDirectory()) walk(p);
          else {
            const rel = relative(dist, p).split('\\').join('/');
            if (['sw.js', 'robots.txt', '_headers'].includes(rel)) continue;
            files[rel] = createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 12);
          }
        }
      };
      walk(dist);
      const tpl = readFileSync(join(import.meta.dirname, 'src/sw-template.js'), 'utf8');
      writeFileSync(join(dist, 'sw.js'), tpl.replace('__FILES__', JSON.stringify(files)).replace('__VERSION__', version));
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  server: { host: true },
  build: { sourcemap: false, chunkSizeWarningLimit: 1500 },
  test: { include: ['tests/**/*.test.ts'] },
});
