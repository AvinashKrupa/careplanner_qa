import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd());

  return {
    plugins: [react(), tailwindcss()],
    define: {
      // No need to define process.env, Vite handles VITE_ prefixed env vars
      //"process.env": process.env, // Allows access to process.env in code
      // Add necessary environment variables to be accessed in the application
      //"process.env.VITE_APP_NAME": JSON.stringify(env.VITE_APP_NAME),
      //"process.env.VITE_APP_API_ENDPOINT": JSON.stringify(env.VITE_APP_API_ENDPOINT)
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        jsvectormap: 'jsvectormap/dist',
      },
    },
    css: {
      preprocessorOptions: {
        // Add preprocessor options if needed, e.g., for Sass or Less.
      },
    },
    build: {
      sourcemap: false, // Disable sourcemaps for production
      minify: 'terser', // Use terser for JavaScript minification
      terserOptions: {
        compress: {
          drop_console: false,
          drop_debugger: true,
        },
      },
      rollupOptions: {
        external: ['jsvectormap'],
        output: {
          // Optionally, additional output settings can be configured here.
        },
      },
    },
  };
});
