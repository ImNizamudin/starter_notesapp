import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    base: "./",
    plugins: [react()],

    server: {
      host: true,
      port: 3000,
      proxy: {
        "/api": {
          target: env.VITE_API_BASE_URL,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
        "/minio": {
          target: env.VITE_API_TARGET?.replace(/\/radarku-bucket-dev$/, ""),
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/minio/, "/radarku-bucket-dev"),
        },
      },
    },

    build: {
      chunkSizeWarningLimit: 1600,
      // HAPUS manualChunks atau gunakan config yang aman
      // rollupOptions: {
      //   output: {
      //     manualChunks: undefined // Biarkan Vite handle sendiri
      //   }
      // }
    },

    // Optimize dependencies
    optimizeDeps: {
      include: ["react", "react-dom", "react/jsx-runtime"],
    },
  };
});

// npm install --save-dev @types/node
// npx vite build --mode production

/*
*  HANDLE : this
// npm install --save-dev rollup-plugin-visualizer

(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rollupOptions.output.manualChunks to improve chunking: https://rollupjs.org/configuration-options/#output-manualchunks
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
*/
