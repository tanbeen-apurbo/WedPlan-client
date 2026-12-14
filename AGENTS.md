<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project guide

## Stack

- Next.js 16.4.5 App Router (`app/`), React 19.3, TypeScript strict mode.
- Tailwind CSS v4 is CSS-first: theme tokens live in `app/globals.css` (`@import "tailwindcss"`, `@theme inline`). There is no `tailwind.config.*` — don't add one.
- shadcn/ui uses the `base-nova` preset built on Base UI (`@base-ui/react/*`), not Radix. `components.json` defines the aliases; generated components belong in `components/ui/`.
- `cn` (the compiled `clsx` + `tailwind-merge` replacement) handles class merging. `lib/utils.ts` only re-exports it; shadcn-generated files import directly from `"cn"`. Don't add `clsx` or `tailwind-merge`.

## Commands

- `npm run dev`, `npm run build`, `npm run start` — Turbopack is the default in Next 16; don't add `--turbopack`.
- `npm run lint` — runs ESLint's flat config directly. `next lint` was removed in Next 16.
- `npm run typecheck` — `tsc --noEmit`.
- `npm run format` — Prettier; only rewrites `**/*.{ts,tsx}`.
- No test runner is configured. Verify with `npm run lint` and `npm run typecheck`, plus `npm run build` after routing or config changes.
- Use npm; `package-lock.json` is the only lockfile.

## Conventions

- `@/*` maps to the repo root (`@/components/...`, `@/lib/...`, `@/hooks/...`), not to `src/`.
- Prettier is configured with no semicolons, double quotes, 2-space indentation, and Tailwind class sorting. Run `npm run format` instead of hand-formatting.
- Base UI composition uses `render={<Tag />}`; there is no Radix-style `asChild`. Use `nativeButton={false}` when rendering a non-`<button>`.
- Theme state is class-based via `next-themes` in `components/theme-provider.tsx`. Pressing `d` toggles dark mode unless focus is in a form field; dark styles key off `.dark`.
- Add shadcn components with `npx shadcn add <name>` (uses the pinned local 4.23 CLI). Keep generated primitives in `components/ui/`.

## Next.js 16 gotchas

- `params`, `searchParams`, `cookies()`, `headers()`, and `draftMode()` are async: `const { id } = await props.params`.
- Middleware is replaced by `proxy.ts` exporting `proxy` (not `middleware.ts`).
- Parallel routes require an explicit `default.js`.
- Trust the bundled docs over training data: `node_modules/next/dist/docs/` for Next.js and `node_modules/@base-ui/react/docs/` for Base UI.
- `next-env.d.ts` is generated and gitignored. The `nextjs-agent-rules` block above is rewritten by `next dev`; leave it intact.
