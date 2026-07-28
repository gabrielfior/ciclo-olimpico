import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Vite + React + Tailwind v4. MathJax is loaded from CDN in index.html,
// so there is no math npm dependency to install.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
