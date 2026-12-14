import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { fileURLToPath } from "node:url";

// Desktop only: the ordinary web configuration remains unchanged.
export default defineConfig(({ mode }) => ({
  define: Object.fromEntries(Object.entries(loadEnv(mode, process.cwd(), "VITE_")).map(
    ([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)],
  )),
  css: { transformer: "lightningcss" },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
  },
  plugins: [
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({
      preset: "node-server",
      output: { dir: "desktop-dist", publicDir: "desktop-dist/public", serverDir: "desktop-dist/server" },
    }),
    react(),
  ],
}));