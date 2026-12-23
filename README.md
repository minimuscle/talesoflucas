# Tales of Lucas

Static React reader for standalone and serial fiction. The homepage is intentionally blank while the visual design is being developed. No WordPress connection or deployment is configured.

## Local development

Use Node 24 LTS for Vite tooling and Bun 1.5.0 for installs and scripts.

```sh
bun install --frozen-lockfile
bun dev
```

- `bun run check` runs formatting checks, linting, type checking, Vitest and a production build.
- `bun format` applies Oxfmt. `bun lint:fix` applies Oxlint fixes.
- `bun run build` produces `dist/`. `bun preview` serves that output locally. Static hosts must serve `index.html` for client-side routes, not missing assets.

## Editing the app

- Start in `src/routes/index.tsx` for the homepage and `src/routes/__root.tsx` for shared layout. TanStack Router regenerates `src/routeTree.gen.ts` during development or build. Commit it with route changes; do not edit it manually.
- Use regular SCSS and BEM (`.story-card`, `.story-card__title`, `.story-card--featured`). Load partials with `@use` from `src/styles/global.scss`. Use Mantine only when a complex control warrants it.
- Write strict TypeScript, named components and `@/` imports. Oxfmt uses 150 columns, two spaces, single quotes and semicolons. Vite enables the experimental Rust React Compiler via `oxc-transform-react`.
- Keep reader content out of Git and public build files. Future TanStack Query requests should wait for 18+ confirmation. Do not store credentials in client-side environment variables.

Use short-lived feature branches and merge after checks pass. CI verifies pull requests and `main`; it does not deploy.
