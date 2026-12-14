module.exports = {
  appId: "com.linkdrop.desktop",
  productName: "Linkdrop",
  electronVersion: "40.0.0",
  directories: { app: "electron", output: "release" },
  files: ["package.json", "main.cjs", "policy.cjs", "local-server.cjs"],
  extraResources: [{ from: "desktop-dist", to: "desktop-dist", filter: ["**/*", "!**/*.map", "!**/.env*", "!**/.git/**"] }],
  asar: true,
  win: { target: [{ target: "nsis", arch: ["x64"] }], artifactName: "Linkdrop-${version}-Setup.${ext}" },
  nsis: { oneClick: false, perMachine: false, allowToChangeInstallationDirectory: true, createDesktopShortcut: true, createStartMenuShortcut: true, shortcutName: "Linkdrop" },
};