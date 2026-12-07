import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Resolve base path for GitHub Pages subpath (e.g. "/<repo>/") or "/" locally
const resolveBasePath = () => {
  const raw = (process.env.VITE_BASE_PATH || '').trim();
  if (!raw || raw === '/') return '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
};

export default defineConfig({
  base: resolveBasePath(),
  plugins: [react()],
  server: {
    port: 3000,
  },
});
