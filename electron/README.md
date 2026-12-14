# Windows desktop integration

## Architecture and compatibility review

- The existing React/TypeScript application uses TanStack Start SSR, TanStack Router, Vite, and shared in-memory state. All seven pages, QR rendering (`qrcode.react`), QR decoding (`@zxing/browser`), theme and animations are unchanged.
- No live database, authenticated API, signaling server, peer-to-peer transport, or internet transfer service exists in this project. Transfers are simulations. Packaging preserves that behavior; it does not turn simulations into networking.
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

The build command intentionally refuses to generate an installer on non-Windows hosts: this sandbox cannot reliably run electron-builder's Windows packaging tools or test a Windows installation. The installer is unsigned unless Windows signing credentials are configured outside the repository; Windows may show an unknown-publisher warning. Do not report the application as ready merely because an installer was generated.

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

Desktop policy/proxy tests and existing web regression tests can run here. A Windows production desktop build, generated Setup.exe, Windows installation, Electron window and physical camera have **not** been verified here. This integration is **not release-ready** until the Windows checks above pass.