# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # start dev server (Turbopack, localhost:3000)
npm run build    # production build (Turbopack)
npm run start    # serve production build
npm run lint     # run ESLint directly (eslint CLI, not next lint)
```

No test suite is configured yet.

## Architecture

This is a **Next.js 16** App Router project using **React 19** and **TypeScript 5** strict mode.

- `app/` — App Router root. `layout.tsx` is the root layout; `page.tsx` is the home route.
- `app/globals.css` — imports Tailwind 4 via `@import "tailwindcss"` and defines CSS custom properties using `@theme inline`.
- `public/` — static assets served at `/`.
- Path alias `@/*` resolves to the project root (e.g., `@/app/...`, `@/lib/...`).

## Next.js 16 Breaking Changes

This version has significant API differences from Next.js 14/15. Key changes:

**`params` and `searchParams` are now Promises** — must be awaited in pages and layouts:
```tsx
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
}
```

**`middleware.ts` is renamed to `proxy.ts`** — the `middleware` export convention is deprecated. Use `proxy` as the function name and filename.

**`next lint` is removed** — use `eslint` directly (already reflected in `package.json`). `next build` no longer runs linting.

**`cacheComponents`** replaces `experimental.dynamicIO` and `experimental.useCache`. Enable with `cacheComponents: true` in `next.config.ts`, then use the `'use cache'` directive and `cacheLife()`/`cacheTag()` from `next/cache`.

**`serverRuntimeConfig`/`publicRuntimeConfig` removed** — use environment variables. Prefix with `NEXT_PUBLIC_` for client access. Use `connection()` from `next/server` to force runtime reads.

**Turbopack is the default bundler** — `next dev` and `next build` both use Turbopack. Custom `webpack` configs in `next.config.ts` will cause build failures unless `--webpack` flag is passed.

**AMP support removed** entirely.

## Tailwind CSS 4

Uses Tailwind 4 with `@tailwindcss/postcss`. Key differences from v3:
- Import with `@import "tailwindcss"` (not `@tailwind base/components/utilities` directives).
- Theme customization uses `@theme inline { ... }` blocks in CSS, not `tailwind.config.js`.
- No `tailwind.config.js` exists or is needed.