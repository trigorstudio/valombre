import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Dev only : POST /api/voices écrit le JSON des voix d'auteur dans public/
      // (enregistré automatiquement depuis le mode admin, pas de téléchargement manuel).
      {
        name: 'voice-lines-upload',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/api/voices', (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405;
              res.end('method not allowed');
              return;
            }
            let body = '';
            req.on('data', (chunk: Buffer) => (body += chunk.toString()));
            req.on('end', () => {
              try {
                JSON.parse(body);
                fs.writeFileSync(
                  path.resolve(__dirname, 'public/dialogue-voices.json'),
                  body
                );
                res.statusCode = 200;
                res.end('ok');
              } catch {
                res.statusCode = 400;
                res.end('invalid json');
              }
            });
          });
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
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      // dialogue-voices.json est exclu du watcher : le mode admin le réécrit à chaque
      // enregistrement voix et un reload en pleine session ferait perdre l'écran admin.
      watch:
        process.env.DISABLE_HMR === 'true'
          ? null
          : {ignored: ['**/dialogue-voices.json']},
    },
  };
});
