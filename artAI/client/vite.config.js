import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// This just tells Vite "this is a React project" — no special config needed.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
