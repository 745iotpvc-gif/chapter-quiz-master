---
name: API server stale dist
description: Why new routes added to api-server don't appear until a manual rebuild is done first
---

The `artifacts/api-server` dev script is `pnpm run build && pnpm run start` (esbuild bundles to `dist/`). If new route files are added after the initial build, the `dist/` directory still contains the old bundle that lacks those routes. The workflow restart triggers a rebuild, but only if the previous dist doesn't already exist and fail silently.

**Why:** esbuild bundles everything from `src/index.ts` into a single `dist/index.mjs`. If routes were added after the last successful build, the `dist/` is stale.

**How to apply:** After adding new route files to `artifacts/api-server/src/routes/`, run `pnpm --filter @workspace/api-server run build` manually once before restarting the workflow, or restart the workflow (which re-runs `pnpm run build`). The workflow restart IS sufficient going forward — the stale-dist issue only happened because the workflow was started while routes were missing.
