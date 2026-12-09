import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  return {
    define: {
      __BUILD_INFO__: JSON.stringify({
        vercelEnv: process.env.VERCEL_ENV ?? 'local',
        branch: process.env.VERCEL_GIT_COMMIT_REF ?? '',
        sha: (process.env.VERCEL_GIT_COMMIT_SHA ?? '').slice(0, 7),
        builtAt: new Date().toISOString(),
      }),
    },
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'verify-supabase-env',
        apply: 'build',
        buildStart(): void {
          if (!process.env.VERCEL) {
            return;
          }

          const vercelEnv = process.env.VERCEL_ENV ?? 'unknown';

          const allViteEntries = new Map<string, string>();
          for (const [k, v] of Object.entries(env)) {
            if (k.startsWith('VITE_') && typeof v === 'string') {
              allViteEntries.set(k, v);
            }
          }
          for (const [k, v] of Object.entries(process.env)) {
            if (k.startsWith('VITE_') && typeof v === 'string' && !allViteEntries.has(k)) {
              allViteEntries.set(k, v);
            }
          }

          for (const [varName, varVal] of allViteEntries) {
            if (varVal.trim().startsWith('sb_secret_')) {
              this.error(
                `A secret key was found in a VITE_ variable (${varName}). Remove it immediately. (VERCEL_ENV=${vercelEnv})`
              );
            }
          }

          const rawUrl = (allViteEntries.get('VITE_SUPABASE_URL') ?? '').trim();
          if (!rawUrl) {
            this.error(
              `VITE_SUPABASE_URL is missing in this Vercel build. Add it under Settings > Environment Variables for the environment being built (VERCEL_ENV=${vercelEnv}) and redeploy.`
            );
          }

          let parsedUrl: URL | null = null;
          try {
            parsedUrl = new URL(rawUrl);
          } catch {
            parsedUrl = null;
          }

          const hasInvalidPath =
            !parsedUrl ||
            parsedUrl.protocol !== 'https:' ||
            !parsedUrl.host ||
            rawUrl.endsWith('/') ||
            rawUrl.toLowerCase().includes('/rest/v1') ||
            (parsedUrl.pathname !== '/' && parsedUrl.pathname !== '') ||
            parsedUrl.search !== '' ||
            parsedUrl.hash !== '';

          if (hasInvalidPath) {
            this.error(
              `VITE_SUPABASE_URL must be the base project address only, with no path and no trailing slash. (VERCEL_ENV=${vercelEnv})`
            );
          }

          const rawAnonKey = (allViteEntries.get('VITE_SUPABASE_ANON_KEY') ?? '').trim();
          if (!rawAnonKey) {
            this.error(
              `VITE_SUPABASE_ANON_KEY is missing in this Vercel build. Add it under Settings > Environment Variables for the environment being built (VERCEL_ENV=${vercelEnv}) and redeploy.`
            );
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      outDir: 'dist',
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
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
