import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// Helper function to find the actual case of src/main.tsx or similar starting path on disk
function resolveMainTsx(): string | null {
  const candidates = [
    'src/main.tsx',
    'Src/main.tsx',
    'SRC/main.tsx',
    'src/Main.tsx',
    'Src/Main.tsx',
    'main.tsx'
  ];
  for (const cand of candidates) {
    const fullPath = path.resolve(process.cwd(), cand);
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }
  return null;
}

const mainTsxResolved = resolveMainTsx();

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'resolve-entry-point-case',
        resolveId(source) {
          // If the import target ends with main.tsx, force it to resolve to the absolute path of the existing main.tsx
          if ((source.endsWith('main.tsx') || source.endsWith('Main.tsx')) && mainTsxResolved) {
            return mainTsxResolved;
          }
          return null;
        }
      }
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('.', import.meta.url)),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
