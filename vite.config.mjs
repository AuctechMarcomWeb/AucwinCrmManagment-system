import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import autoprefixer from 'autoprefixer'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    build: { outDir: 'build' },
    css: {
      postcss: { plugins: [autoprefixer({})] },
      preprocessorOptions: {
        scss: {
          quietDeps: true,
          silenceDeprecations: ['import', 'legacy-js-api'],
        },
      },
    },
    esbuild: {
      loader: 'jsx',
      include: /src\/.*\.jsx?$/,
      exclude: [],
    },
    optimizeDeps: {
      force: true,
      esbuildOptions: { loader: { '.js': 'jsx' } },
    },
    resolve: {
      alias: [{ find: 'src/', replacement: `${path.resolve(__dirname, 'src')}/` }],
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
    server: {
      port: 5181,
      strictPort: true,
      host: true,
      open: true,
      allowedHosts: ['admin.aucwin.ca', 'localhost', '.aucwin.ca'],
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: 5181,
      host: true,
      allowedHosts: ['admin.aucwin.ca', 'localhost', '.aucwin.ca'],
    },
  }
})
