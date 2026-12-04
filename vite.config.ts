import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/** The preview page only (`npm run dev`); the package itself is built with tsc. */
export default defineConfig({
  root: "preview",
  plugins: [react()],
  server: { port: 5180, open: true },
});
