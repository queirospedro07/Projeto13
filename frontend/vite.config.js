import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { siteMetadata } from './site-metadata.js';

function validarEnderecoProducao(nome, valor, caminhos) {
  const endereco = valor?.trim() || '';
  const url = URL.parse(endereco);
  if (
    !endereco.startsWith('https://') || !url || url.username || url.password ||
    !caminhos.includes(url.pathname) || url.search || url.hash
  ) {
    throw new Error(`Configure ${nome} com um endereço HTTPS válido para publicar o NEXO.`);
  }
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build' && (process.env.VERCEL_ENV === 'production' || env.VITE_VERCEL_ENV === 'production')) {
    validarEnderecoProducao('VITE_API_URL', env.VITE_API_URL, ['/', '/api', '/api/']);
    if (env.VITE_SOCKET_URL) {
      validarEnderecoProducao('VITE_SOCKET_URL', env.VITE_SOCKET_URL, ['/', '/api', '/api/']);
    }
    validarEnderecoProducao('VITE_SITE_URL', env.VITE_SITE_URL, ['/']);
  }
  const configuredApi = env.VITE_API_URL;
  const devProxy = process.env.NEXO_DEV_API_PROXY || 'http://localhost:5000';
  const arranqueLocal = process.env.NEXO_DEV_FIND_PORT === '1';
  let apiOrigin = '';
  if (configuredApi && /^https?:\/\//.test(configuredApi)) {
    try {
      apiOrigin = new URL(configuredApi).origin;
    } catch {
    }
  }
  let socketHttpOrigin = apiOrigin;
  if (env.VITE_SOCKET_URL && /^https?:\/\//.test(env.VITE_SOCKET_URL)) {
    try {
      socketHttpOrigin = new URL(env.VITE_SOCKET_URL).origin;
    } catch {
    }
  }
  const socketOrigin = socketHttpOrigin ? socketHttpOrigin.replace(/^http/, 'ws') : '';
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self' https://www.youtube.com",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob: https: http:",
    "media-src 'self' blob: https: http:",
    `connect-src 'self' ${apiOrigin} ${socketHttpOrigin} ${socketOrigin} https: wss:`,
    'frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com',
    "form-action 'self'",
  ].filter(Boolean).join('; ');
  return {
    plugins: [
      react(),
      siteMetadata(env.VITE_SITE_URL),
      {
        name: 'production-content-security-policy',
        apply: 'build',
        transformIndexHtml() {
          return [
            {
              tag: 'meta',
              attrs: { 'http-equiv': 'Content-Security-Policy', content: csp },
              injectTo: 'head-prepend',
            },
          ];
        },
      },
    ],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (
              /node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id)
            )
              return 'vendor-react';
          },
        },
      },
    },
    server: {
      port: arranqueLocal ? 5174 : 5173,
      strictPort: !arranqueLocal,
      proxy: {
        '/api': { target: devProxy, changeOrigin: true },
        '/socket.io': { target: devProxy, ws: true },
      },
    },
  };
});
