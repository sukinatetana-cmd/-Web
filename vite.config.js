import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "prioritize-entry-module",
      transformIndexHtml: {
        order: "post",
        handler(html) {
          return html.replace(
            /<script type="module"(?![^>]*\bfetchpriority=)([^>]*)>/,
            '<script type="module" fetchpriority="high"$1>',
          );
        },
      },
    },
  ],
  resolve: {
    alias: [
      { find: "react-dom/client", replacement: "preact/compat/client" },
      { find: "react-dom", replacement: "preact/compat" },
      { find: "react/jsx-dev-runtime", replacement: "preact/jsx-dev-runtime" },
      { find: "react/jsx-runtime", replacement: "preact/jsx-runtime" },
      { find: /^react$/, replacement: "preact/compat" },
    ],
  },
  build: {
    target: "es2020",
    sourcemap: false,
  },
});
