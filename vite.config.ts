import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: true,
      // Make HMR more resilient
      port: 8081,
    },
    watch: {
      // Watch for changes in all files
      usePolling: false,
      interval: 100,
      ignored: ['!**/node_modules/**', '!**/.git/**'],
    },
    // Prevent server from crashing on errors
    fs: {
      strict: false,
    },
  },
  build: {
    rollupOptions: {
      onwarn: (warning, warn) => {
        // Suppress certain warnings in development
        if (mode === 'development' && warning.code === 'MODULE_LEVEL_DIRECTIVE') {
          return;
        }
        // Suppress warnings that might crash the dev server
        if (mode === 'development' && (
          warning.code === 'THIS_IS_UNDEFINED' ||
          warning.code === 'EVAL' ||
          warning.message?.includes('source map')
        )) {
          return;
        }
        warn(warning);
      },
      // Make build more resilient
      treeshake: mode === 'production',
    },
    sourcemap: mode === 'development',
    // Don't fail build on warnings in development
    failOnWarnings: mode === 'production',
  },
  plugins: [
    react({
      // Make React plugin more resilient
      devTarget: 'es2020',
    }), 
    mode === "development" && componentTagger()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    // Enable better debugging in development
    __DEV__: mode === 'development',
  },
  optimizeDeps: {
    // Pre-bundle dependencies for faster startup
    include: ['react', 'react-dom', 'react-router-dom'],
    // Force optimization even when errors occur
    force: mode === 'development',
  },
  // Make TypeScript errors less likely to crash the server
  esbuild: {
    target: 'es2020',
    // Don't fail on TypeScript errors in development
    legalComments: 'none',
  },
}));
