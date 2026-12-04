import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** The component gallery only (`npm run dev`, `npm run build:gallery`); the package itself is built with tsc. */
export default defineConfig({
  root: "preview",
  // Relative paths, so the built gallery works from any host and sub-folder (Vercel, Netlify, GitHub Pages).
  base: "./",
  plugins: [react()],
  server: { port: 5180, open: true },
  build: { outDir: "../gallery-dist", emptyOutDir: true },
});
