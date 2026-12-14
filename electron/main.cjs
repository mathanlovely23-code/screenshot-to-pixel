const { app, BrowserWindow, dialog, shell, utilityProcess } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const { ORIGIN, isOwnUrl, allowPermission } = require("./policy.cjs");
const { createProxy, listen, reservePort, waitForServer } = require("./local-server.cjs");

app.setName("Linkdrop");
let serverProcess;
let proxy;
let quitting = false;
function fail(error) {
  if (quitting) return;
  dialog.showErrorBox("Linkdrop could not start", String(error?.message ?? error));
  app.quit();
}
function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true },
  });
  win.webContents.session.setPermissionCheckHandler((contents, permission, origin, details) =>
    Boolean(contents) && allowPermission(permission, origin, details?.mediaType ? [details.mediaType] : []));
  win.webContents.session.setPermissionRequestHandler((contents, permission, callback, details) =>
    callback(isOwnUrl(contents.getURL()) && allowPermission(permission, details.requestingUrl, details.mediaTypes ?? [])));
  win.webContents.on("will-navigate", (event, url) => {
    if (!isOwnUrl(url)) { event.preventDefault(); if (/^https?:/.test(url)) void shell.openExternal(url); }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url) && !isOwnUrl(url)) void shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-attach-webview", (event) => event.preventDefault());
  win.webContents.on("render-process-gone", (_event, details) => fail(new Error(`The application window stopped (${details.reason}). Please reopen Linkdrop.`)));
  win.once("ready-to-show", () => win.show());
  void win.loadURL(ORIGIN).catch(fail);
}
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on("second-instance", () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win?.isMinimized()) win.restore();
    win?.focus();
  });
  app.on("window-all-closed", () => app.quit());
  app.on("before-quit", () => { quitting = true; proxy?.close(); serverProcess?.kill(); });
  app.whenReady().then(async () => {
    const output = app.isPackaged ? path.join(process.resourcesPath, "desktop-dist") : path.join(__dirname, "..", "desktop-dist");
    const entry = path.join(output, "server", "index.mjs");
    if (!fs.existsSync(entry)) throw new Error("The desktop server build is missing. Run the Windows desktop build first.");
    const port = await reservePort();
    serverProcess = utilityProcess.fork(entry, [], {
      cwd: output, stdio: "pipe", serviceName: "Linkdrop application server",
      env: { ...process.env, NODE_ENV: "production", NITRO_HOST: "127.0.0.1", HOST: "127.0.0.1", NITRO_PORT: String(port), PORT: String(port) },
    });
    serverProcess.on("exit", (code) => { if (!quitting) fail(new Error(`The application server stopped (exit ${code}).`)); });
    serverProcess.stdout?.on("data", (chunk) => console.log(String(chunk)));
    serverProcess.stderr?.on("data", (chunk) => console.error(String(chunk)));
    await waitForServer(port, () => quitting);
    proxy = createProxy(port);
    await listen(proxy);
    proxy.on("error", fail);
    createWindow();
  }).catch(fail);
}