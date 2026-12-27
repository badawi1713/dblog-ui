import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000' },
  },
  resolve: { tsconfigPaths: true },
  // Vitest hanya menguji fungsi biasa, jadi tidak butuh plugin server.
  plugins: mode === 'test' ? [] : [tailwindcss(), tanstackStart(), nitro(), viteReact()],
}));
