import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    react(),

    federation({
      name: "products",
      filename: "remoteEntry.js",

      exposes: {
        "./Products": "./src/Products.tsx",
      },

      shared: {
        react: {
          requiredVersion: "^19.0.0",
        },
        "react-dom": {
          requiredVersion: "^19.0.0",
        },
      },
    }),
  ],

  server: {
    port: 5001,
    strictPort: true,
  },

  preview: {
    port: 5001,
    strictPort: true,
  },

  build: {
    target: "esnext",
    minify: false,
  },
});
