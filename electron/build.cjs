const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const buildOnly = process.argv.includes("--build-only");
if (!buildOnly && process.platform !== "win32") {
  console.error("Windows installer generation must run on Windows. This environment cannot verify Windows installation.");
  process.exit(1);
}
const root = path.join(__dirname, "..");
const env = { ...process.env };
delete env.LOVABLE_NITRO_PRESET;
delete env.NITRO_PRESET;
function run(script, args) {
  const result = spawnSync(process.execPath, [script, ...args], { cwd: root, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
run(path.join(root, "node_modules", "vite", "bin", "vite.js"), ["build", "--config", "vite.desktop.config.ts"]);
const output = path.join(root, "desktop-dist");
if (!fs.existsSync(path.join(output, "server", "index.mjs")) || !fs.existsSync(path.join(output, "public"))) {
  throw new Error("Missing TanStack server or public assets. Packaging has been stopped.");
}
if (!buildOnly) {
  run(path.join(root, "node_modules", "electron-builder", "cli.js"), ["--config", "electron/builder.cjs", "--win", "--x64"]);
}