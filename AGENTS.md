<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep shared navigation and ephemeral sharing state in the root shell so file selection and history survive page navigation.
- Keep file sharing explicitly simulated until a real peer-to-peer transport is integrated; never upload user-selected files in this frontend demonstration.
- Give each workspace page a separate TanStack file route and its own metadata so every navigation destination is directly addressable.
- Define visual styles and theme colors in the global CSS design system so all pages share accessible light and dark appearances.
- Isolate Electron under electron/ and use a separate desktop Vite configuration so packaging never changes the web deployment or UI.
- Run the desktop TanStack Node server in an Electron utility process behind a loopback-only, same-origin proxy; never use file:// or expose Node APIs to the renderer.
- Generate NSIS installers on Windows using electron-builder; sandbox cross-platform packaging cannot establish Windows installation readiness.
- Use direct Vite/TanStack/Nitro plugins only in the separate desktop configuration because the Lovable wrapper pins sandbox builds to the web deployment target.
