# Windows desktop integration

## Architecture and compatibility review

- The existing React/TypeScript application uses TanStack Start SSR, TanStack Router, Vite, and shared in-memory state. All seven pages, QR rendering (`qrcode.react`), QR decoding (`@zxing/browser`), theme and animations are unchanged.
- Transfers remain simulations. Desktop packaging does not implement real sharing or change the existing Lovable Cloud configuration.
- The ordinary Vite configuration remains unchanged. `vite.desktop.config.ts` generates a separate Nitro Node server and public assets under `desktop-dist`. Electron runs this server in a utility process, without requiring Node.js on the user's PC.
- A stable, loopback-only HTTP origin serves the app through a same-origin proxy. This supports SSR, nested-route reloads, cookies and server requests without the blank-window/routing problems of `file://`.
- Renderer Node access is disabled; context isolation, sandboxing and browser security remain enabled. Camera access is restricted to the app's own origin and video only. External web links open in the default browser.
- Windows must allow desktop camera access. A physical-camera QR scan still requires Windows hardware testing. The existing session-only profile, selected files and history still reset when the app restarts or refreshes.
- The existing Manrope font is loaded from Google Fonts: without internet it falls back to the existing system font stack. No styles were changed.
- Private secrets must never be embedded in an installer. Future secret-backed services require a hosted service. Managed Google sign-in cannot run inside an Electron window.

## Build on Windows x64

Install Node.js 22 or newer and Bun, then use the existing repository:

```powershell
bun install
bun run test:desktop
bun run test -- --maxWorkers=2
bun run desktop:dist
```

The requested electron-builder NSIS configuration produces:

```text
release/Linkdrop-1.0.0-Setup.exe
```

To build and launch before making an installer:

```powershell
bun run desktop:build
bun run desktop:start
```

`desktop:build` can compile the desktop assets on any supported build host. `desktop:dist` intentionally requires Windows: this sandbox cannot reliably run electron-builder's Windows packaging tools or test a Windows installation. The installer is unsigned unless Windows signing credentials are configured outside the repository; Windows may show an unknown-publisher warning. Do not report the application as ready merely because an installer was generated.

## Generate the installer with a Windows GitHub runner

The manually triggered workflow `.github/workflows/windows-installer.yml` uses a Windows machine, installs dependencies, runs tests, builds the current application and invokes electron-builder. It does not publish or change the web app.

1. Use the project's connected GitHub repository with these changes synced.
2. Open **Actions**, select **Windows Setup.exe**, then select **Run workflow**.
3. After a successful run, download the **Windows-Setup** artifact and extract `Linkdrop-1.0.0-Setup.exe`.
4. Install and test it on a Windows PC using the checklist below.

The workflow has been configured but has not been run from this environment. A successful packaging job does not establish that installation, camera scanning or the Electron window works on Windows.

## Required Windows release checks — not yet completed

- Generate the desktop production build and NSIS installer successfully.
- Install as a standard Windows user, including an installation path with spaces; launch from both shortcuts.
- Navigate to all seven pages, reload a nested page, and confirm styles/assets render.
- Select actual files, generate/copy/regenerate their QR code, simulate a transfer, pause/resume/cancel it, and verify history updates.
- Scan a real valid app QR with a physical camera; test invalid/unreadable QR, retry, camera denial and cleanup.
- Check light/dark themes and existing animations against the web application.
- Close/reopen, launch a second instance, and verify the local server shuts down with the app.
- Uninstall and reinstall; verify installer/uninstaller behavior and document session-only data behavior.
- Real same-Wi-Fi and internet file delivery cannot be verified until a real transport is separately integrated; that would be a feature change outside this packaging work.

## Current verification status

The separate desktop Node-server production build passed here. Eight desktop packaging/security/proxy tests and nine existing application tests passed. Headless Chromium exercised the production bundle through the desktop proxy: all seven screens, nested-route reloads, interactive notifications, real file selection, QR generation and the unchanged simulated connection flow passed without page errors. No application screens, theme or sharing behavior were edited.

The Windows workflow is configured but has not been executed. A generated Setup.exe, Windows installation, Electron window and physical camera have **not** been verified here. This integration is **not release-ready** until the Windows checks above pass.