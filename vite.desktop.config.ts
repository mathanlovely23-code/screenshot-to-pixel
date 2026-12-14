import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Desktop only: the ordinary web configuration remains unchanged.
export default defineConfig({
  tanstackStart: { server: { entry: "server" } },
  nitro: {
    preset: "node-server",
    output: { dir: "desktop-dist", publicDir: "desktop-dist/public", serverDir: "desktop-dist/server" },
  },
});