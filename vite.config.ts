import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // The landing page is the first thing a prospect loads on a phone, so the initial
      // chunk should not carry the charting library, the PDF generator, or the Phase 4-7
      // consoles. Those are split out and loaded on demand.
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            // Vite's preload helper is a virtual module the entry always imports. If
            // Rollup parks it inside a big vendor chunk, the entry statically imports
            // that whole chunk just to get the helper — which is how the 576 kB pdf
            // bundle ended up preloaded on the landing page. Give it its own chunk.
            if (
              id.includes('vite/preload-helper') ||
              id.includes('vite/modulepreload-polyfill')
            ) {
              return 'vite-helpers';
            }

            if (!id.includes('node_modules')) return undefined;

            // Only pin the packages that genuinely are shared by the eager landing path.
            // React and the icon set are imported from nearly every screen, so they earn
            // stable long-cached chunks of their own.
            if (id.includes('lucide-react')) return 'icons';
            if (id.includes('react-dom') || id.includes('/react/') || id.includes('scheduler')) {
              return 'react';
            }

            // Everything else is left to Rollup.
            //
            // A catch-all `return 'vendor'` here was actively harmful: it forced every
            // package into one eager chunk, so jsPDF's transitive dependencies — canvg,
            // fast-png, pako, fflate, iobuffer, core-js, ~200 kB of them — were downloaded
            // on the landing page even though jsPDF itself is dynamically imported.
            // Left alone, Rollup places a dynamic import's exclusive dependencies inside
            // that dynamic chunk, which is exactly what we want.
            return undefined;
          },
        },
      },
      // With the consoles split out the main chunk lands well under this; the warning is
      // kept low deliberately so a regression is noticed.
      chunkSizeWarningLimit: 700,
      // Off by default: express.static serves everything in dist/, so shipping maps would
      // publish the full readable source to anyone who guesses the filename, with nothing
      // consuming them. Set SOURCEMAP=hidden once an error tracker is wired up — that
      // emits maps for upload without a browser-visible reference.
      sourcemap:
        process.env.SOURCEMAP === 'hidden'
          ? 'hidden'
          : process.env.SOURCEMAP === 'true',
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
